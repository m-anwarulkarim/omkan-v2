package notifications

import "testing"

func TestRenderTemplate(t *testing.T) {
	tests := []struct {
		name   string
		tmpl   string
		vars   map[string]any
		expect string
	}{
		{
			name:   "single variable",
			tmpl:   "Hello {{user_name}}!",
			vars:   map[string]any{"user_name": "Alice"},
			expect: "Hello Alice!",
		},
		{
			name:   "multiple variables",
			tmpl:   "Order {{order_number}} totals {{amount}} {{currency}}",
			vars:   map[string]any{"order_number": "ORD-001", "amount": 150, "currency": "BDT"},
			expect: "Order ORD-001 totals 150 BDT",
		},
		{
			name:   "no variables in template",
			tmpl:   "Plain text notification",
			vars:   map[string]any{"unused": "value"},
			expect: "Plain text notification",
		},
		{
			name:   "nil vars",
			tmpl:   "Hello {{name}}",
			vars:   nil,
			expect: "Hello {{name}}",
		},
		{
			name:   "empty template",
			tmpl:   "",
			vars:   map[string]any{"name": "Bob"},
			expect: "",
		},
		{
			name:   "repeated placeholder",
			tmpl:   "{{name}} said hi to {{name}}",
			vars:   map[string]any{"name": "Eve"},
			expect: "Eve said hi to Eve",
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := renderTemplate(tt.tmpl, tt.vars)
			if got != tt.expect {
				t.Errorf("renderTemplate(%q, %v) = %q, want %q", tt.tmpl, tt.vars, got, tt.expect)
			}
		})
	}
}

func TestNilIfEmpty(t *testing.T) {
	if got := nilIfEmpty(""); got != nil {
		t.Errorf("nilIfEmpty(\"\") = %v, want nil", *got)
	}
	if got := nilIfEmpty("hello"); got == nil || *got != "hello" {
		t.Error("nilIfEmpty(\"hello\") should return pointer to \"hello\"")
	}
}
