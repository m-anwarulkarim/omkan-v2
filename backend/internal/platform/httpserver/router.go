package httpserver

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/accounts"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/addresses"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/admin"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/cart"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/catalog"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/checkout"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/compat_v2"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/couriers"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/extensions"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/geo"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/identity"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/loyalty"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/marketing"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/media"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/notifications"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/orders"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/payments"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/refunds"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/riders"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/sellers"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/shipping"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/storefront"
	"github.com/kaz2cu/omkan-v2/backend/internal/modules/support"
	"github.com/kaz2cu/omkan-v2/backend/internal/platform/cache"
	mailtransport "github.com/kaz2cu/omkan-v2/backend/internal/platform/mail"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

type Dependencies struct {
	DB                 *gorm.DB
	Cache              *redis.Client
	AssetBase          string
	Identity           *identity.Service
	PublicAppURL       string
	Production         bool
	StoreTimezone      *time.Location
	SteadfastAPIKey    string
	SteadfastSecretKey string
	OTPSecret          string
	Mailer             mailtransport.Sender
}

func Router(deps Dependencies) http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.RequestID, middleware.Recoverer, middleware.Compress(5), middleware.Timeout(15*time.Second))
	r.Get("/api/v1/health/live", func(w http.ResponseWriter, _ *http.Request) {
		jsonResponse(w, http.StatusOK, map[string]any{"status": "ok"})
	})
	r.Get("/api/v1/health/ready", func(w http.ResponseWriter, req *http.Request) {
		ctx, cancel := context.WithTimeout(req.Context(), 2*time.Second)
		defer cancel()
		sqlDB, err := deps.DB.DB()
		if err == nil {
			err = sqlDB.PingContext(ctx)
		}
		if err == nil {
			err = deps.Cache.Ping(ctx).Err()
		}
		if err != nil {
			jsonResponse(w, http.StatusServiceUnavailable, map[string]any{"status": "unavailable"})
			return
		}
		jsonResponse(w, http.StatusOK, map[string]any{"status": "ready"})
	})
	r.Get("/api/v1/public/config", func(w http.ResponseWriter, req *http.Request) {
		guestEnabled := true
		if sqlDB, err := deps.DB.DB(); err == nil {
			guestEnabled = checkout.GuestCheckoutEnabled(req.Context(), sqlDB)
		}
		jsonResponse(w, http.StatusOK, map[string]any{
			"asset_base_url":         deps.AssetBase,
			"guest_checkout_enabled": guestEnabled,
		})
	})
	if deps.Identity != nil {
		sqlDB, dbErr := deps.DB.DB()
		login := identity.Handler{Service: deps.Identity, Cache: deps.Cache, PublicAppURL: deps.PublicAppURL, Production: deps.Production}
		r.Route("/api/v1/auth", func(route chi.Router) {
			route.Post("/login", login.Login)
			route.Post("/refresh", login.Refresh)
			route.Post("/logout", login.Logout)
			route.With(identity.RequireRoles(deps.Identity)).Get("/me", login.Me)
			if dbErr == nil {
				verification := identity.VerificationHandler{DB: sqlDB, Cache: deps.Cache, Mail: deps.Mailer, Secret: []byte(deps.OTPSecret)}
				route.Post("/register", verification.Register)
				route.Post("/verify-email", verification.VerifyEmail)
				route.Post("/resend-verification", verification.ResendVerification)
				route.Post("/password/forgot", verification.ForgotPassword)
				route.Post("/password/reset", verification.ResetPassword)
				route.Post("/otp/send", verification.SendPhoneOTP)
				route.Post("/otp/verify", verification.VerifyPhoneOTP)
				route.With(identity.RequireRoles(deps.Identity)).Delete("/oauth/{provider}", verification.RevokeOAuth)
			}
		})
		if dbErr == nil {
			compatAPI := compat_v2.Handler{DB: sqlDB, SystemKey: deps.OTPSecret}
			r.Route("/api/v2", func(route chi.Router) {
				route.Use(compatAPI.EnsureSystemKey)
				route.Get("/business-settings", cache.CachedJSON(deps.Cache, "v2:settings", 60*time.Second, compatAPI.BusinessSettings))
				route.Get("/categories", cache.CachedJSON(deps.Cache, "v2:categories", 60*time.Second, compatAPI.Categories))
				route.Get("/products", cache.CachedJSON(deps.Cache, "v2:products", 30*time.Second, compatAPI.Products))
				route.With(identity.RequireRoles(deps.Identity)).Get("/carts", compatAPI.CartSummary)
				route.With(identity.RequireRoles(deps.Identity)).Get("/orders", compatAPI.CustomerOrders)
				route.With(identity.RequireRoles(deps.Identity, "rider")).Get("/delivery-boy/assigned-deliveries", compatAPI.DeliveryBoyAssigned)
			})
			accountAPI := accounts.Handler{DB: sqlDB}
			r.Route("/api/v1/me", func(route chi.Router) {
				route.Use(identity.RequireRoles(deps.Identity))
				route.Get("/profile", accountAPI.Profile)
				route.Patch("/profile", accountAPI.UpdateProfile)
				route.Post("/password", accountAPI.ChangePassword)
				route.Get("/sessions", accountAPI.Sessions)
				route.Delete("/sessions", accountAPI.RevokeAllSessions)
				route.Delete("/sessions/{id}", accountAPI.RevokeSession)
				route.Get("/applications", accountAPI.ApplicationStatus)
				route.Post("/seller-application", accountAPI.SellerApplication)
				route.Post("/rider-application", accountAPI.RiderApplication)
			})
			catalogAPI := catalog.Handler{DB: sqlDB}
			geoAPI := geo.Handler{DB: sqlDB}
			extAPI := extensions.Handler{DB: sqlDB}
			r.Route("/api/v1/geo", func(route chi.Router) {
				route.Get("/countries", geoAPI.Countries)
				route.Get("/countries/{countryID}/states", geoAPI.States)
				route.Get("/states/{stateID}/cities", geoAPI.Cities)
				route.Get("/cities/{cityID}/areas", geoAPI.Areas)
			})
			r.Route("/api/v1/catalog", func(route chi.Router) {
				route.Get("/categories", cache.CachedJSON(deps.Cache, "catalog:categories", 60*time.Second, catalogAPI.Categories))
				route.Get("/brands", cache.CachedJSON(deps.Cache, "catalog:brands", 60*time.Second, catalogAPI.Brands))
				route.Get("/products", catalogAPI.Products)
				route.Get("/products/{slug}", catalogAPI.Product)
				route.Get("/products/{id}/reviews", catalogAPI.ProductReviews)
				route.Get("/products/{id}/queries", catalogAPI.ProductQueries)
				route.Get("/preorders", extAPI.PublicPreorders)
				route.Get("/classified", extAPI.PublicClassifieds)
			})
			orderAPI := orders.Handler{DB: sqlDB, Location: deps.StoreTimezone}
			cartAPI := cart.Handler{DB: sqlDB}
			checkoutAPI := checkout.Handler{DB: sqlDB}
			addressAPI := addresses.Handler{DB: sqlDB}
			shippingAPI := shipping.Handler{DB: sqlDB}
			paymentAPI := payments.Handler{DB: sqlDB, WebhookSecret: deps.OTPSecret, BaseURL: deps.PublicAppURL}
			loyaltyAPI := loyalty.Handler{DB: sqlDB}
			refundAPI := refunds.Handler{DB: sqlDB}
			sellerAPI := sellers.Handler{DB: sqlDB}
			mediaAPI := media.Handler{DB: sqlDB}
			marketingAPI := marketing.Handler{DB: sqlDB}
			supportAPI := support.Handler{DB: sqlDB}
			notifAPI := notifications.Handler{DB: sqlDB}
			courierAPI := couriers.Handler{DB: sqlDB, Steadfast: couriers.NewSteadfastClient(deps.SteadfastAPIKey, deps.SteadfastSecretKey)}
			storefrontAPI := storefront.Handler{DB: sqlDB}
			r.With(identity.RequireRoles(deps.Identity)).Post("/api/v1/media/assets", mediaAPI.RegisterAsset)
			r.Get("/api/v1/storefront/home", cache.CachedJSON(deps.Cache, "storefront:home", 30*time.Second, storefrontAPI.Home))
			r.Get("/api/v1/marketing/storefront", cache.CachedJSON(deps.Cache, "marketing:storefront", 30*time.Second, marketingAPI.Storefront))
			r.Post("/api/v1/marketing/newsletter", marketingAPI.SubscribeNewsletter)
			r.Get("/api/v1/payments/methods", cache.CachedJSON(deps.Cache, "payments:methods", 60*time.Second, paymentAPI.PublicMethods))
			r.Post("/api/v1/payments/webhooks/{provider}", paymentAPI.Webhook)
			r.Get("/api/v1/refunds/reasons", refundAPI.Reasons)
			r.Get("/api/v1/shipping/pickup-points", shippingAPI.PublicPickupPoints)
			r.Post("/api/v1/couriers/steadfast/webhook", courierAPI.SteadfastWebhook)
			r.Get("/api/v1/search", extAPI.Search)
			r.Post("/api/v1/checkout/guest-order", checkoutAPI.PlaceGuestOrder)
			r.Get("/feeds/facebook-catalogue.csv", marketingAPI.FacebookCatalogueCSV)
			r.Get("/feeds/google-merchant.xml", marketingAPI.GoogleMerchantXML)
			r.Route("/api/v1/account", func(route chi.Router) {
				route.Use(identity.RequireRoles(deps.Identity, "customer"))
				route.Get("/addresses", addressAPI.List)
				route.Post("/addresses", addressAPI.Create)
				route.Get("/addresses/{id}", addressAPI.Detail)
				route.Put("/addresses/{id}", addressAPI.Replace)
				route.Delete("/addresses/{id}", addressAPI.Delete)
				route.Get("/orders", orderAPI.CustomerList)
				route.Get("/orders/{id}", orderAPI.CustomerDetail)
				route.Get("/orders/{id}/invoice", orderAPI.CustomerInvoice)
				route.Post("/orders/{id}/cancel", orderAPI.CustomerCancel)
				route.Post("/orders/{id}/adjustments/{adjId}/respond", orderAPI.CustomerRespondAdjustment)
				route.Get("/cart", cartAPI.Get)
				route.Post("/cart/coupon", cartAPI.ApplyCoupon)
				route.Delete("/cart/coupon", cartAPI.RemoveCoupon)
				route.Post("/checkout/quotes", checkoutAPI.CreateQuote)
				route.Get("/checkout/quotes/{id}", checkoutAPI.GetQuote)
				route.Post("/checkout/orders", checkoutAPI.PlaceCODOrder)
				route.Put("/cart/items", cartAPI.PutItem)
				route.Delete("/cart/items/{variantID}", cartAPI.DeleteItem)
				route.Post("/payments/initiate", paymentAPI.InitiateAttempt)
				route.Post("/payments/offline-proof", paymentAPI.SubmitOfflineProof)
				route.Get("/wallet", loyaltyAPI.Wallet)
				route.Get("/club-points", loyaltyAPI.ClubPoints)
				route.Post("/club-points/convert", loyaltyAPI.ConvertPoints)
				route.Get("/refunds", refundAPI.CustomerList)
				route.Post("/refunds", refundAPI.CustomerCreate)
				route.Get("/wishlist", marketingAPI.WishlistList)
				route.Post("/wishlist", marketingAPI.WishlistAdd)
				route.Delete("/wishlist/{productID}", marketingAPI.WishlistRemove)
				route.Post("/follow-shops/{shopID}", marketingAPI.FollowShop)
				route.Delete("/follow-shops/{shopID}", marketingAPI.UnfollowShop)
				route.Get("/tickets", supportAPI.ListTickets)
				route.Post("/tickets", supportAPI.CreateTicket)
				route.Post("/tickets/{id}/replies", supportAPI.ReplyTicket)
				route.Get("/notifications", notifAPI.List)
				route.Post("/notifications/{id}/read", notifAPI.MarkRead)
				route.Post("/notifications/read-all", notifAPI.MarkAllRead)
				route.Get("/notifications/unread-count", notifAPI.UnreadCount)
				route.Get("/affiliate", extAPI.AffiliateOverview)
				route.Post("/affiliate/withdraw", extAPI.AffiliateWithdraw)
				route.Post("/auctions/{id}/bid", extAPI.PlaceAuctionBid)
				route.Post("/preorders", extAPI.ReservePreorder)
				route.Post("/sourcing/orders", extAPI.CreateSourcingOrder)
				route.Post("/reviews", catalogAPI.CreateReview)
				route.Post("/queries", catalogAPI.CreateQuery)
				route.Get("/conversations", supportAPI.ListConversations)
				route.Post("/conversations", supportAPI.StartConversation)
				route.Post("/conversations/{id}/messages", supportAPI.SendMessage)
				route.Post("/classified", extAPI.CreateClassified)
			})
			r.Route("/api/v1/seller", func(route chi.Router) {
				route.Use(identity.RequireRoles(deps.Identity, "seller"))
				route.Get("/refunds", refundAPI.SellerList)
				route.Get("/orders", orderAPI.SellerList)
				route.Get("/orders/{id}", orderAPI.SellerDetail)
				route.Get("/orders/{id}/invoice", orderAPI.SellerInvoice)
				route.Post("/orders/{id}/status", orderAPI.SellerUpdateStatus)
				route.Post("/orders/{id}/adjust-price", orderAPI.SellerAdjustPrice)
				route.Get("/products", catalogAPI.SellerProducts)
				route.Post("/products", catalogAPI.CreateSellerProduct)
				route.Get("/products/{id}", catalogAPI.SellerProduct)
				route.Patch("/products/{id}", catalogAPI.UpdateSellerProduct)
				route.Delete("/products/{id}", catalogAPI.DeleteSellerProduct)
				route.Post("/products/{id}/submit", catalogAPI.SubmitSellerProduct)
				route.Post("/products/{id}/variants", catalogAPI.SellerAddVariant)
				route.Get("/inventory/low-stock", catalogAPI.SellerLowStock)
				route.Get("/shop", sellerAPI.GetShop)
				route.Patch("/shop", sellerAPI.UpdateShop)
				route.Get("/overview", sellerAPI.Overview)
				route.Get("/commissions", sellerAPI.Commissions)
				route.Get("/payouts", sellerAPI.ListPayouts)
				route.Post("/payouts", sellerAPI.RequestPayout)
				route.Get("/packages", sellerAPI.ListPackages)
				route.Post("/packages/purchase", sellerAPI.PurchasePackage)
				route.Get("/reviews", sellerAPI.ListReviews)
				route.Get("/queries", sellerAPI.ListQueries)
				route.Get("/conversations", sellerAPI.ListConversations)
				route.Get("/media", sellerAPI.ListMedia)
				route.Post("/queries/{id}/answer", catalogAPI.SellerAnswerQuery)
				route.Post("/conversations/{id}/messages", supportAPI.SendMessage)
				route.With(identity.RequireModuleEnabled(sqlDB, "modules.pos.enabled")).Post("/pos/sessions", extAPI.OpenPOSSession)
				route.Get("/products/{id}/shipping", shippingAPI.SellerGetProductRule)
				route.Put("/products/{id}/shipping", shippingAPI.SellerPutProductRule)
				route.Patch("/variants/{variantID}/price", catalogAPI.UpdateSellerVariantPrice)
				route.Get("/variants/{variantID}/stock-movements", catalogAPI.SellerStockMovements)
				route.Post("/variants/{variantID}/stock-adjustments", catalogAPI.SellerAdjustStock)
			})
			riderAPI := riders.Handler{DB: sqlDB}
			r.Route("/api/v1/rider", func(route chi.Router) {
				route.Use(identity.RequireRoles(deps.Identity, "rider"))
				route.Get("/overview", riderAPI.Overview)
				route.Get("/jobs", riderAPI.List)
				route.Get("/jobs/{id}", riderAPI.Detail)
				route.Post("/jobs/{id}/accept", riderAPI.Accept)
				route.Post("/jobs/{id}/pickup", riderAPI.Pickup)
				route.Post("/jobs/{id}/on-the-way", riderAPI.OnTheWay)
				route.Post("/jobs/{id}/deliver", riderAPI.Deliver)
				route.Post("/jobs/{id}/cancel-request", riderAPI.RequestCancel)
				route.Get("/cancel-requests", riderAPI.ListCancelRequests)
				route.Get("/collections", riderAPI.ListCollections)
				route.Get("/earnings", riderAPI.ListEarnings)
				route.Get("/finance", riderAPI.Finance)
				route.Post("/payouts", riderAPI.RequestPayout)
			})
			adminOverview := admin.OverviewHandler{DB: sqlDB, Location: deps.StoreTimezone}
			moderation := admin.ModerationHandler{DB: sqlDB}
			usersAPI := admin.UsersHandler{DB: sqlDB}
			riderAccounts := admin.RidersHandler{DB: sqlDB}
			sellerAccounts := admin.SellersHandler{DB: sqlDB}
			staffAccounts := admin.StaffHandler{DB: sqlDB}
			adminSettings := admin.SettingsHandler{DB: sqlDB}
			adminPanels := admin.PanelsHandler{DB: sqlDB}
			r.Route("/api/v1/admin", func(route chi.Router) {
				route.Use(identity.RequireRoles(deps.Identity, "admin", "super_admin"))
				route.With(identity.RequirePermission(sqlDB, "admin.overview.read")).Get("/overview", adminOverview.ServeHTTP)
				route.With(identity.RequirePermission(sqlDB, "admin.accounts.read")).Get("/users", usersAPI.List)
				route.With(identity.RequireRoles(deps.Identity, "super_admin")).Patch("/users/{id}/status", usersAPI.SetStatus)
				route.With(identity.RequireRoles(deps.Identity, "super_admin")).Get("/staff", staffAccounts.List)
				route.With(identity.RequireRoles(deps.Identity, "super_admin")).Post("/staff/{id}/grant", staffAccounts.Grant)
				route.With(identity.RequireRoles(deps.Identity, "super_admin")).Post("/staff/{id}/revoke", staffAccounts.Revoke)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.read")).Get("/orders", orderAPI.AdminList)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.read")).Get("/orders/{id}", orderAPI.AdminDetail)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.read")).Get("/orders/{id}/invoice", orderAPI.AdminInvoice)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.manage")).Post("/orders/{id}/status", orderAPI.AdminUpdateStatus)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.manage")).Post("/orders/{id}/adjust-price", orderAPI.AdminAdjustPrice)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.manage")).Post("/order-adjustments/{adjId}/revert", orderAPI.AdminRevertAdjustment)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.manage")).Get("/orders/price-adjustment-settings", orderAPI.AdminGetAdjustmentSettings)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.manage")).Patch("/orders/price-adjustment-settings", orderAPI.AdminUpdateAdjustmentSettings)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.manage")).Post("/orders/{id}/assign-rider", riderAPI.AdminAssignOrder)
				route.With(identity.RequirePermission(sqlDB, "admin.products.review")).Get("/products", catalogAPI.AdminProducts)
				route.With(identity.RequirePermission(sqlDB, "admin.products.review")).Get("/products/pending", moderation.PendingProducts)
				route.With(identity.RequirePermission(sqlDB, "admin.products.review")).Get("/products/{id}", catalogAPI.AdminProduct)
				route.With(identity.RequirePermission(sqlDB, "admin.products.review")).Post("/products/{id}/decision", moderation.DecideProduct)
				route.With(identity.RequirePermission(sqlDB, "admin.shipping.manage")).Get("/products/{id}/shipping", shippingAPI.AdminGetProductRule)
				route.With(identity.RequirePermission(sqlDB, "admin.shipping.manage")).Put("/products/{id}/shipping", shippingAPI.AdminPutProductRule)
				route.With(identity.RequirePermission(sqlDB, "admin.catalog.stock")).Get("/variants/{variantID}/stock-movements", catalogAPI.AdminStockMovements)
				route.With(identity.RequirePermission(sqlDB, "admin.catalog.stock")).Post("/variants/{variantID}/stock-adjustments", catalogAPI.AdminAdjustStock)
				route.With(identity.RequirePermission(sqlDB, "admin.sellers.review")).Get("/sellers/pending", moderation.PendingSellers)
				route.With(identity.RequirePermission(sqlDB, "admin.sellers.review")).Post("/sellers/{id}/decision", moderation.DecideSeller)
				route.With(identity.RequirePermission(sqlDB, "admin.sellers.manage")).Patch("/sellers/{id}/status", sellerAccounts.SetStatus)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.review")).Get("/riders", riderAccounts.List)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.review")).Post("/riders/{id}/decision", riderAccounts.Decide)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.manage")).Patch("/riders/{id}/status", riderAccounts.SetStatus)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.manage")).Post("/riders/cancel-requests/{id}/decide", riderAPI.AdminDecideCancelRequest)
				route.With(identity.RequirePermission(sqlDB, "admin.riders.manage")).Post("/riders/collections/{id}/settle", riderAPI.AdminSettleCOD)
				route.With(identity.RequirePermission(sqlDB, "admin.catalog.write")).Post("/products/bulk-import", catalogAPI.AdminBulkImportProducts)
				route.With(identity.RequirePermission(sqlDB, "admin.coupons.manage")).Post("/flash-deals", marketingAPI.AdminCreateFlashDeal)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.read")).Get("/couriers", courierAPI.AdminListProviders)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.read")).Get("/couriers/steadfast", courierAPI.SteadfastConfig)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.read")).Get("/couriers/steadfast/shipments", courierAPI.ListSteadfast)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.book")).Post("/couriers/steadfast/orders/{id}/book", courierAPI.BookSteadfast)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.book")).Post("/couriers/steadfast/shipments/{id}/refresh", courierAPI.RefreshSteadfast)
				route.With(identity.RequirePermission(sqlDB, "admin.couriers.book")).Post("/couriers/steadfast/shipments/{id}/reconcile", courierAPI.ReconcileSteadfast)
				route.With(identity.RequireRoles(deps.Identity, "super_admin")).Patch("/couriers/steadfast", courierAPI.SetSteadfastConfig)
				route.With(identity.RequirePermission(sqlDB, "admin.payments.manage")).Patch("/payments/methods", paymentAPI.AdminToggleMethod)
				route.With(identity.RequirePermission(sqlDB, "admin.payments.manage")).Post("/payments/offline-proofs/{id}/review", paymentAPI.AdminReviewOfflineProof)
				route.With(identity.RequirePermission(sqlDB, "admin.refunds.manage")).Get("/refunds", refundAPI.AdminList)
				route.With(identity.RequirePermission(sqlDB, "admin.refunds.manage")).Post("/refunds/{id}/decide", refundAPI.AdminDecide)
				route.With(identity.RequirePermission(sqlDB, "admin.catalog.write")).Post("/categories", catalogAPI.AdminCreateCategory)
				route.With(identity.RequirePermission(sqlDB, "admin.catalog.write")).Post("/brands", catalogAPI.AdminCreateBrand)
				route.With(identity.RequirePermission(sqlDB, "admin.sellers.manage")).Post("/sellers/payouts/{id}/decide", sellerAPI.AdminDecidePayout)
				route.With(identity.RequirePermission(sqlDB, "admin.cms.manage")).Get("/media", mediaAPI.AdminGallery)
				route.With(identity.RequirePermission(sqlDB, "admin.reports.read")).Get("/reports/sales", extAPI.AdminSalesReport)
				route.With(identity.RequirePermission(sqlDB, "admin.reports.read")).Get("/reports/orders.csv", adminSettings.ExportOrdersCSV)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/modules", adminSettings.ListModules)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Patch("/modules/{key}", adminSettings.SetModuleToggle)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/audit-logs", adminSettings.AuditLogs)
				route.With(identity.RequirePermission(sqlDB, "admin.coupons.manage")).Post("/coupons", adminSettings.CreateCoupon)
				route.With(identity.RequirePermission(sqlDB, "admin.cms.manage")).Post("/pages", adminSettings.UpsertPage)
				route.With(identity.RequireModuleEnabled(sqlDB, "modules.pos.enabled"), identity.RequirePermission(sqlDB, "admin.orders.manage")).Post("/pos/sessions", extAPI.OpenPOSSession)
				route.With(identity.RequirePermission(sqlDB, "admin.sellers.review")).Get("/sellers", adminPanels.ListSellers)
				route.With(identity.RequirePermission(sqlDB, "admin.coupons.manage")).Get("/coupons", adminPanels.ListCoupons)
				route.With(identity.RequirePermission(sqlDB, "admin.support.manage")).Get("/tickets", adminPanels.ListTickets)
				route.With(identity.RequirePermission(sqlDB, "admin.orders.read")).Get("/sourcing-orders", adminPanels.ListSourcingOrders)
				route.With(identity.RequirePermission(sqlDB, "admin.payments.manage")).Get("/payments/methods", adminPanels.ListPaymentMethods)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/settings", adminPanels.ListSettings)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Patch("/settings", adminPanels.UpdateSetting)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/storefront/settings", storefrontAPI.AdminGetHomeSettings)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Patch("/storefront/settings", storefrontAPI.AdminUpdateHomeSettings)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/notifications/types", notifAPI.AdminListTypes)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Patch("/notifications/types/{id}", notifAPI.AdminToggleType)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Get("/notifications/templates", notifAPI.AdminListTemplates)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Put("/notifications/templates/{id}", notifAPI.AdminUpdateTemplate)
				route.With(identity.RequirePermission(sqlDB, "admin.settings.manage")).Post("/notifications/broadcast", notifAPI.AdminBroadcast)
			})
		}
	}
	return r
}

func jsonResponse(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}
