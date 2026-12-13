# Musc Store — Admin Dashboard Full Specification

> **Stack**: React 18 + Vite + Tailwind CSS + Framer Motion + React Router  
> **Path**: `/admin/*`  
> **Auth Guard**: كل الصفحات محمية بـ `<AdminRoute>` يتحقق من الـ role

---

## 1. هيكل الملفات المقترح

```
src/
├── admin/
│   ├── components/
│   │   ├── AdminLayout.jsx          # Sidebar + Topbar wrapper
│   │   ├── AdminSidebar.jsx         # القائمة الجانبية
│   │   ├── AdminTopbar.jsx          # شريط أعلى الصفحة
│   │   ├── StatsCard.jsx            # كارت إحصائية
│   │   ├── DataTable.jsx            # جدول بيانات قابل لإعادة الاستخدام
│   │   ├── StatusBadge.jsx          # badge الحالة
│   │   ├── ConfirmModal.jsx         # modal تأكيد الحذف
│   │   ├── ImageUpload.jsx          # رفع الصور
│   │   └── RoleGuard.jsx            # يخفي/يظهر UI بناء على الـ role
│   ├── pages/
│   │   ├── Overview.jsx             # الصفحة الرئيسية
│   │   ├── Orders/
│   │   │   ├── OrdersList.jsx       # قائمة الطلبات
│   │   │   └── OrderDetail.jsx      # تفاصيل طلب واحد
│   │   ├── Products/
│   │   │   ├── ProductsList.jsx     # قائمة المنتجات
│   │   │   └── ProductForm.jsx      # إضافة / تعديل منتج
│   │   ├── Categories.jsx           # الأقسام
│   │   ├── Customers/
│   │   │   ├── CustomersList.jsx    # قائمة العملاء
│   │   │   └── CustomerDetail.jsx   # ملف العميل
│   │   ├── Inventory.jsx            # المخزون
│   │   ├── Analytics.jsx            # التقارير
│   │   ├── Promotions.jsx           # الكوبونات والعروض
│   │   ├── Brands.jsx               # إدارة البراندات
│   │   ├── Users.jsx                # إدارة المستخدمين (Super Admin)
│   │   ├── Roles.jsx                # الأدوار والصلاحيات (Super Admin)
│   │   └── Settings.jsx             # إعدادات المتجر
│   ├── context/
│   │   └── AdminAuthContext.jsx     # Auth state + role
│   ├── hooks/
│   │   ├── useAdminAuth.js          # hook للـ auth
│   │   ├── useOrders.js             # جلب وتعديل الطلبات
│   │   ├── useProducts.js           # جلب وتعديل المنتجات
│   │   └── useStats.js              # جلب الإحصاءات
│   └── utils/
│       ├── permissions.js           # منطق الصلاحيات
│       └── formatters.js            # تنسيق التاريخ والأسعار
```

---

## 2. نظام الأدوار والصلاحيات

### 2.1 الأدوار

```js
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN:       'admin',
  BRAND:       'brand',
}
```

### 2.2 الصلاحيات (Permissions)

```js
export const PERMISSIONS = {
  // Users & Roles
  MANAGE_USERS:       'manage_users',       // Super Admin only
  MANAGE_ROLES:       'manage_roles',       // Super Admin only
  ASSIGN_PERMISSIONS: 'assign_permissions', // Super Admin only

  // Orders
  VIEW_ALL_ORDERS:    'view_all_orders',    // Super + Admin
  VIEW_OWN_ORDERS:    'view_own_orders',    // Brand (طلبات منتجاتها فقط)
  UPDATE_ORDER:       'update_order',       // Super + Admin
  CANCEL_ORDER:       'cancel_order',       // Super + Admin

  // Products
  VIEW_ALL_PRODUCTS:  'view_all_products',  // Super + Admin
  VIEW_OWN_PRODUCTS:  'view_own_products',  // Brand
  CREATE_PRODUCT:     'create_product',     // Super + Admin + Brand
  EDIT_ANY_PRODUCT:   'edit_any_product',   // Super + Admin
  EDIT_OWN_PRODUCT:   'edit_own_product',   // Brand
  DELETE_PRODUCT:     'delete_product',     // Super + Admin

  // Customers
  VIEW_CUSTOMERS:     'view_customers',     // Super + Admin
  EDIT_CUSTOMER:      'edit_customer',      // Super + Admin

  // Inventory
  VIEW_INVENTORY:     'view_inventory',     // Super + Admin + Brand (own)
  UPDATE_STOCK:       'update_stock',       // Super + Admin

  // Analytics
  VIEW_ALL_ANALYTICS: 'view_all_analytics', // Super + Admin
  VIEW_OWN_ANALYTICS: 'view_own_analytics', // Brand

  // Promotions
  MANAGE_PROMOTIONS:  'manage_promotions',  // Super + Admin
  VIEW_PROMOTIONS:    'view_promotions',    // Brand (قراءة فقط)

  // Brands
  MANAGE_BRANDS:      'manage_brands',      // Super Admin only

  // Settings
  MANAGE_SETTINGS:    'manage_settings',    // Super Admin only
  VIEW_SETTINGS:      'view_settings',      // Admin (قراءة)
}
```

### 2.3 الـ Default Permissions لكل Role

```js
export const ROLE_DEFAULTS = {
  super_admin: Object.values(PERMISSIONS), // كل الصلاحيات

  admin: [
    PERMISSIONS.VIEW_ALL_ORDERS,
    PERMISSIONS.UPDATE_ORDER,
    PERMISSIONS.CANCEL_ORDER,
    PERMISSIONS.VIEW_ALL_PRODUCTS,
    PERMISSIONS.CREATE_PRODUCT,
    PERMISSIONS.EDIT_ANY_PRODUCT,
    PERMISSIONS.DELETE_PRODUCT,
    PERMISSIONS.VIEW_CUSTOMERS,
    PERMISSIONS.EDIT_CUSTOMER,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.UPDATE_STOCK,
    PERMISSIONS.VIEW_ALL_ANALYTICS,
    PERMISSIONS.MANAGE_PROMOTIONS,
    PERMISSIONS.VIEW_SETTINGS,
  ],

  brand: [
    PERMISSIONS.VIEW_OWN_ORDERS,
    PERMISSIONS.VIEW_OWN_PRODUCTS,
    PERMISSIONS.CREATE_PRODUCT,
    PERMISSIONS.EDIT_OWN_PRODUCT,
    PERMISSIONS.VIEW_INVENTORY,
    PERMISSIONS.VIEW_OWN_ANALYTICS,
    PERMISSIONS.VIEW_PROMOTIONS,
  ],
}
```

### 2.4 فحص الصلاحيات

```js
// utils/permissions.js
export function hasPermission(user, permission) {
  if (!user) return false
  if (user.role === ROLES.SUPER_ADMIN) return true
  return user.permissions?.includes(permission) ?? false
}

export function canEditProduct(user, product) {
  if (hasPermission(user, PERMISSIONS.EDIT_ANY_PRODUCT)) return true
  if (hasPermission(user, PERMISSIONS.EDIT_OWN_PRODUCT)) {
    return product.brandId === user.brandId
  }
  return false
}

// RoleGuard component
export function RoleGuard({ permission, children, fallback = null }) {
  const { user } = useAdminAuth()
  if (!hasPermission(user, permission)) return fallback
  return children
}
```

---

## 3. Auth Flow

### 3.1 Login

```
POST /api/admin/login
Body: { email, password }
Response: { token, user: { id, name, role, permissions[], brandId? } }
```

**منطق الـ Login:**
1. المستخدم يكتب إيميل وباسورد
2. الـ API يرجع token + user object
3. نحفظ token في `localStorage` أو `httpOnly cookie`
4. نحفظ user في Context
5. نعمل redirect لـ `/admin/overview`

### 3.2 Route Guard

```jsx
function AdminRoute({ children, permission }) {
  const { user, loading } = useAdminAuth()

  if (loading) return <AdminSkeleton />
  if (!user)   return <Navigate to="/admin/login" />
  if (permission && !hasPermission(user, permission)) {
    return <Navigate to="/admin/unauthorized" />
  }
  return children
}
```

### 3.3 Token Refresh

- Token صالح لـ 24 ساعة
- Refresh token صالح لـ 7 أيام
- على كل request، نتحقق من صلاحية الـ token
- لو انتهى، نعمل logout تلقائي

---

## 4. Layout

### 4.1 AdminLayout

```
┌─────────────────────────────────────────────────────┐
│  Topbar: Logo + Breadcrumb + Notifications + Avatar  │
├──────────────┬──────────────────────────────────────┤
│              │                                       │
│   Sidebar    │         Page Content                  │
│   (240px)    │         (flex-1)                      │
│              │                                       │
└──────────────┴──────────────────────────────────────┘
```

### 4.2 Topbar items

- لوغو Musc (يسار)
- Breadcrumb ديناميكي (وسط)
- 🔔 Notifications badge (يمين)
- Avatar + اسم المستخدم + role badge (يمين)
- زر تصغير الـ Sidebar

### 4.3 Sidebar items بناء على الـ Role

```
للجميع:
  📊 Overview
  📦 الطلبات         (view_all_orders أو view_own_orders)
  🛍️ المنتجات        (view_all_products أو view_own_products)
  📈 التقارير        (view_all_analytics أو view_own_analytics)

Admin + Super:
  👥 العملاء         (view_customers)
  📦 المخزون         (view_inventory)
  🎟️ الكوبونات       (manage_promotions)
  🗂️ الأقسام         (edit_any_product)

Super Admin فقط:
  🏪 البراندات        (manage_brands)
  👤 المستخدمين      (manage_users)
  🔐 الأدوار         (manage_roles)
  ⚙️ الإعدادات       (manage_settings)

دائماً:
  🚪 تسجيل الخروج
```

---

## 5. الصفحات — تفصيل كامل

---

### 5.1 Overview `/admin/overview`

**الهدف:** نظرة عامة على أداء المتجر

**المكونات:**

#### KPI Cards (4 بطاقات)
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ إجمالي المبيع│ │ الطلبات اليوم│ │ عدد العملاء  │ │ منتجات نشطة  │
│  125,400 جم  │ │      48      │ │    1,840     │ │     342      │
│  ↑ 12%       │ │  ↑ 8%        │ │  ↑ 5%        │ │  12 جديد     │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

**منطق:**
- يجلب البيانات من API عند mount
- يحسب % التغيير بالمقارنة مع الفترة السابقة
- يعرض skeleton أثناء التحميل

#### Sales Chart
- Line chart للمبيعات — آخر 30 يوم أو 12 شهر
- Toggle بين: يومي / أسبوعي / شهري
- Tooltip يعرض المبلغ والتاريخ

#### طلبات تحتاج تدخل (Needs Action)
- الطلبات في حالة "قيد المعالجة" الأقدم من 24 ساعة
- يعرض أعلى 5 طلبات
- زر "معالجة الكل"

#### آخر الطلبات (mini table)
- أحدث 10 طلبات
- رقم الطلب، اسم العميل، المبلغ، الحالة، التاريخ
- رابط "عرض الكل"

#### المنتجات الأكثر مبيعاً
- أعلى 5 منتجات مبيعاً هذا الشهر
- صورة + اسم + عدد المبيعات + المبلغ

#### تنبيهات المخزون
- المنتجات التي وصلت للحد الأدنى
- لون أحمر إذا كان الكمية = 0 (نفذ)
- لون أصفر إذا كانت الكمية < حد التنبيه

**APIs:**
```
GET /api/admin/stats/overview
  Response: {
    totalSales, salesChange,
    todayOrders, ordersChange,
    totalCustomers, customersChange,
    activeProducts, newProducts,
    salesChart: [{date, amount}],
    pendingOrders: [Order],
    recentOrders: [Order],
    topProducts: [Product],
    lowStockAlerts: [Product]
  }
```

---

### 5.2 الطلبات `/admin/orders`

#### 5.2.1 قائمة الطلبات

**الفلاتر:**
```
┌─────────────────────────────────────────────────────┐
│ 🔍 بحث (رقم/اسم/هاتف)  │ الحالة ▼ │ التاريخ ▼ │ تصدير │
└─────────────────────────────────────────────────────┘
```

**حالات الطلب:**
```js
const ORDER_STATUSES = {
  pending:    { label: 'قيد المعالجة', color: 'blue'   },
  confirmed:  { label: 'مؤكد',         color: 'purple' },
  preparing:  { label: 'جاري التحضير', color: 'yellow' },
  shipped:    { label: 'تم الشحن',     color: 'orange' },
  delivered:  { label: 'تم التوصيل',   color: 'green'  },
  cancelled:  { label: 'ملغي',         color: 'red'    },
  refunded:   { label: 'مسترجع',       color: 'gray'   },
}
```

**أعمدة الجدول:**
| الحقل | النوع | قابل للترتيب |
|-------|-------|-------------|
| رقم الطلب | string | ✓ |
| اسم العميل | string | ✓ |
| المنتجات | count | - |
| المبلغ | number | ✓ |
| طريقة الدفع | string | - |
| الحالة | badge | ✓ |
| التاريخ | date | ✓ |
| الإجراءات | buttons | - |

**الإجراءات على الطلب:**
- 👁️ عرض التفاصيل
- ✏️ تعديل الحالة
- 🖨️ طباعة الفاتورة
- ❌ إلغاء الطلب

**منطق تعديل الحالة:**
```
pending → confirmed → preparing → shipped → delivered
                                          ↘ cancelled
```
- لا يمكن الرجوع للحالة السابقة بعد "shipped"
- الإلغاء ممكن حتى "preparing" فقط

**Bulk Actions:**
- تحديد عدة طلبات
- تغيير الحالة دفعة واحدة
- تصدير CSV للمحدد

**Pagination:**
- 20 طلب لكل صفحة (قابل للتغيير: 20/50/100)
- يظهر عدد النتائج الكلي

**APIs:**
```
GET  /api/admin/orders?status=&search=&page=&limit=&sort=&from=&to=
PATCH /api/admin/orders/:id/status
  Body: { status, note? }
POST  /api/admin/orders/bulk-update
  Body: { ids[], status }
GET  /api/admin/orders/export?...filters
```

#### 5.2.2 تفاصيل الطلب `/admin/orders/:id`

**Layout:**
```
┌─────────────────────────────────┬──────────────────┐
│ المنتجات + الأسعار              │ الحالة + Timeline│
│                                 │                  │
│ بيانات العميل                   │ ملاحظات داخلية  │
│                                 │                  │
│ عنوان التوصيل                   │ معلومات الدفع    │
└─────────────────────────────────┴──────────────────┘
```

**Timeline الحالة:**
- يعرض كل تغيير في الحالة
- اسم من غيّر + التاريخ والوقت
- ملاحظة اختيارية مع كل تغيير

**الإجراءات:**
- تعديل الحالة (مع ملاحظة)
- إضافة ملاحظة داخلية
- طباعة فاتورة PDF
- إرسال إيميل تأكيد للعميل

---

### 5.3 المنتجات `/admin/products`

#### 5.3.1 قائمة المنتجات

**الفلاتر:**
```
🔍 بحث │ الفئة ▼ │ البراند ▼ │ الحالة ▼ │ المخزون ▼ │ + إضافة منتج
```

**أعمدة الجدول:**
| الحقل | الوصف |
|-------|-------|
| صورة | thumbnail |
| اسم المنتج | مع SKU |
| الفئة | category badge |
| السعر | + سعر قبل الخصم |
| المخزون | عدد + progress bar ملون |
| الحالة | نشط / مخفي / مسودة |
| البراند | لو Super/Admin |
| الإجراءات | تعديل / حذف / تكرار |

**Bulk Actions:**
- حذف محدد
- تغيير الحالة
- تعديل السعر بنسبة %

#### 5.3.2 فورم المنتج (إضافة/تعديل)

**الأقسام:**

**1. المعلومات الأساسية**
```
الاسم (ar)          الاسم (en)
الوصف (rich text editor)
الفئة (dropdown)    القسم الفرعي (cascading dropdown)
البراند (dropdown — Super/Admin only)
```

**2. الصور**
```
- رفع صور متعددة (drag & drop)
- تحديد صورة رئيسية
- إعادة ترتيب الصور
- max 10 صور | max 5MB لكل صورة
- تحويل تلقائي لـ WebP
```

**3. التسعير**
```
السعر الأساسي      السعر قبل الخصم
نسبة الخصم (يحسب تلقائياً)
السعر شامل الضريبة ✓
```

**4. المخزون**
```
SKU (auto-generated أو manual)
الكمية الحالية
حد التنبيه (تنبيه عند الوصول)
تتبع المخزون ✓
```

**5. الـ Variants (اختياري)**
```
+ إضافة variant group (مثال: اللون، الحجم)
  لكل group: قيم متعددة
  لكل combination: سعر + مخزون مختلف
```

**6. تفاصيل الشحن**
```
الوزن (kg)         الأبعاد (cm)
شحن مجاني ✓       وقت التوصيل
```

**7. SEO**
```
Meta Title         Meta Description
Slug (auto من الاسم)
```

**8. الإعدادات**
```
الحالة: نشط / مخفي / مسودة
تاريخ النشر (scheduled publishing)
المنتجات ذات الصلة
```

**منطق الـ Brand:**
- لو المستخدم Brand، يرى منتجاته فقط
- لا يرى الـ Brand dropdown
- يحفظ `brandId` تلقائياً من user profile

**APIs:**
```
GET    /api/admin/products?...filters
POST   /api/admin/products
PUT    /api/admin/products/:id
DELETE /api/admin/products/:id
POST   /api/admin/products/:id/duplicate
POST   /api/admin/products/images          (upload)
DELETE /api/admin/products/:id/images/:imageId
```

---

### 5.4 الأقسام `/admin/categories`

**Features:**
- Drag & drop لإعادة الترتيب
- Parent / Child categories (شجرة)
- صورة لكل قسم
- Slug يولد تلقائياً
- عدد المنتجات في كل قسم
- إخفاء / إظهار قسم

**منطق الشجرة:**
```
الأجهزة الكهربائية
  ├── تلفزيونات
  ├── غسالات
  ├── ثلاجات
  └── تكييفات
المنتجات الصحية
  ├── أطقم صحي
  ├── خلاطات وشاور
  └── أحواض
```

**APIs:**
```
GET    /api/admin/categories (شجرة كاملة)
POST   /api/admin/categories
PUT    /api/admin/categories/:id
DELETE /api/admin/categories/:id
PATCH  /api/admin/categories/reorder
  Body: { items: [{id, parentId, order}] }
```

---

### 5.5 العملاء `/admin/customers`

#### 5.5.1 قائمة العملاء

**الفلاتر:**
```
🔍 بحث (اسم/هاتف/إيميل) │ تاريخ التسجيل ▼ │ الإجمالي ▼
```

**أعمدة:**
| الاسم | الهاتف | الإيميل | عدد الطلبات | الإجمالي | آخر طلب | الإجراءات |

#### 5.5.2 ملف العميل `/admin/customers/:id`

```
┌──────────────────────────┬─────────────────────────┐
│ بيانات العميل             │ إجمالي الإنفاق           │
│ الاسم، الهاتف، الإيميل    │ عدد الطلبات              │
│ تاريخ التسجيل            │ متوسط قيمة الطلب         │
├──────────────────────────┴─────────────────────────┤
│ سجل الطلبات (mini table)                            │
├─────────────────────────────────────────────────────┤
│ العناوين المحفوظة                                    │
└─────────────────────────────────────────────────────┘
```

**APIs:**
```
GET  /api/admin/customers?...
GET  /api/admin/customers/:id
PUT  /api/admin/customers/:id
GET  /api/admin/customers/:id/orders
```

---

### 5.6 المخزون `/admin/inventory`

**Features:**

**1. جدول المخزون**
```
المنتج │ SKU │ الكمية │ الحد الأدنى │ الحالة │ آخر تحديث │ تعديل
```

**ألوان الحالة:**
- 🟢 متاح (qty > threshold)
- 🟡 منخفض (qty ≤ threshold)
- 🔴 نفذ (qty = 0)

**2. تعديل الكمية**
- تعديل مباشر في الجدول (inline edit)
- أو modal بـ السبب (استلام بضاعة / تعديل يدوي / خسارة)

**3. سجل الحركات**
```
التاريخ │ المنتج │ النوع │ الكمية │ بواسطة │ ملاحظة
```

**4. Import/Export**
- استيراد المخزون من Excel
- تصدير تقرير المخزون

**5. تنبيهات تلقائية**
- إيميل أو notification عند وصول المخزون للحد الأدنى

**APIs:**
```
GET   /api/admin/inventory?...
PATCH /api/admin/inventory/:productId
  Body: { quantity, reason, note }
GET   /api/admin/inventory/movements
POST  /api/admin/inventory/import
GET   /api/admin/inventory/export
```

---

### 5.7 التقارير `/admin/analytics`

**الأقسام:**

**1. تقرير المبيعات**
- إجمالي المبيعات خلال فترة
- مقارنة بالفترة السابقة
- Chart (Line/Bar) قابل للتبديل
- تصفية: يومي / أسبوعي / شهري / سنوي

**2. تقرير المنتجات**
- أكثر المنتجات مبيعاً (جدول + bar chart)
- المنتجات الأقل مبيعاً
- معدل التحويل لكل منتج

**3. تقرير العملاء**
- عملاء جدد vs عائدون
- متوسط قيمة الطلب
- أكثر العملاء إنفاقاً

**4. تقرير المدفوعات**
- توزيع طرق الدفع (Pie chart)
- نسبة الطلبات الملغاة والمستردة
- إجمالي الاسترجاعات

**5. تقرير البراند (للـ Brand)**
- نفس التقارير لكن لمنتجاته فقط

**APIs:**
```
GET /api/admin/analytics/sales?from=&to=&period=
GET /api/admin/analytics/products?...
GET /api/admin/analytics/customers?...
GET /api/admin/analytics/payments?...
```

---

### 5.8 الكوبونات والعروض `/admin/promotions`

#### 5.8.1 الكوبونات

**أنواع الخصم:**
```js
const COUPON_TYPES = {
  percentage: 'خصم نسبة %',
  fixed:      'خصم قيمة ثابتة',
  free_ship:  'شحن مجاني',
}
```

**إعدادات الكوبون:**
```
كود الكوبون (auto-generate أو manual)
نوع الخصم                    قيمة الخصم
الحد الأدنى للطلب            الحد الأقصى للخصم (للنسبة)
تاريخ البداية               تاريخ الانتهاء
عدد مرات الاستخدام الكلي     عدد مرات الاستخدام لكل عميل
تطبيق على: كل المنتجات / فئات محددة / منتجات محددة
حالة: نشط / متوقف
```

**إحصاءات الكوبون:**
- عدد الاستخدامات
- إجمالي الخصومات الممنوحة
- آخر استخدام

#### 5.8.2 البانرات الترويجية

```
إضافة بانر:
- صورة البانر
- الرابط عند الضغط
- الموقع: Hero / Promo Banner / Popup
- تاريخ البداية والانتهاء
- الترتيب
```

**APIs:**
```
GET    /api/admin/coupons?...
POST   /api/admin/coupons
PUT    /api/admin/coupons/:id
DELETE /api/admin/coupons/:id
GET    /api/admin/coupons/:id/stats
GET    /api/admin/banners
POST   /api/admin/banners
PUT    /api/admin/banners/:id
DELETE /api/admin/banners/:id
```

---

### 5.9 البراندات `/admin/brands` (Super Admin)

**Features:**
- إضافة براند جديد (اسم، لوغو، وصف، معلومات التواصل)
- ربط مستخدمين بالبراند
- صلاحيات خاصة بكل براند
- إحصاءات كل براند (مبيعات، منتجات، طلبات)
- تفعيل / تعطيل البراند

**أعمدة جدول البراندات:**
```
اللوغو │ الاسم │ المنتجات │ المبيعات │ المستخدمين │ الحالة │ الإجراءات
```

**APIs:**
```
GET    /api/admin/brands
POST   /api/admin/brands
PUT    /api/admin/brands/:id
DELETE /api/admin/brands/:id
GET    /api/admin/brands/:id/stats
POST   /api/admin/brands/:id/users
DELETE /api/admin/brands/:id/users/:userId
```

---

### 5.10 المستخدمين `/admin/users` (Super Admin)

**أعمدة الجدول:**
```
الاسم │ الإيميل │ الدور │ البراند │ تاريخ الإنشاء │ آخر دخول │ الحالة │ الإجراءات
```

**إضافة مستخدم جديد:**
```
1. اسم المستخدم
2. الإيميل
3. كلمة مرور مؤقتة
4. اختيار الدور (Admin / Brand)
5. إذا Brand → اختيار البراند
6. تخصيص الصلاحيات (checkboxes على PERMISSIONS)
7. إرسال دعوة بالإيميل
```

**تعديل المستخدم:**
- تغيير الصلاحيات
- تغيير الدور
- تعطيل الحساب
- إعادة تعيين كلمة المرور

**منطق الصلاحيات UI:**
```
[ ] الطلبات
  [✓] عرض كل الطلبات
  [✓] تعديل الطلبات
  [ ] حذف الطلبات

[ ] المنتجات
  [✓] عرض المنتجات
  [✓] إضافة منتج
  [ ] حذف منتج
  ...
```

**APIs:**
```
GET    /api/admin/users
POST   /api/admin/users
PUT    /api/admin/users/:id
DELETE /api/admin/users/:id
PATCH  /api/admin/users/:id/toggle-status
POST   /api/admin/users/:id/reset-password
```

---

### 5.11 الأدوار `/admin/roles` (Super Admin)

- عرض الأدوار الافتراضية (super_admin, admin, brand)
- إمكانية إنشاء دور مخصص (Custom Role)
- تحديد الصلاحيات لكل دور
- الأدوار الافتراضية لا يمكن حذفها

**APIs:**
```
GET    /api/admin/roles
POST   /api/admin/roles
PUT    /api/admin/roles/:id
DELETE /api/admin/roles/:id  (custom roles only)
```

---

### 5.12 الإعدادات `/admin/settings` (Super Admin)

**الأقسام:**

**1. إعدادات المتجر**
```
اسم المتجر              لوغو المتجر
الوصف                   العملة الافتراضية
اللغة الافتراضية         المنطقة الزمنية
بريد التواصل            رقم التليفون
```

**2. إعدادات الشحن**
```
تكلفة الشحن الافتراضية
حد الشحن المجاني
مناطق الشحن + تكاليفها
وقت التوصيل الافتراضي
```

**3. إعدادات الدفع**
```
تفعيل / تعطيل:
  [ ] الدفع عند الاستلام
  [ ] بطاقة بنكية (Stripe / Paymob)
  [ ] محفظة إلكترونية
  [ ] تقسيط
API Keys للـ payment gateways
```

**4. إعدادات الإيميل**
```
SMTP Settings
قوالب الإيميل (تأكيد الطلب، الشحن، الاسترجاع)
```

**5. إعدادات الـ SEO**
```
Meta Title الافتراضي
Meta Description
Google Analytics ID
Facebook Pixel ID
```

**6. الـ Maintenance Mode**
```
تفعيل وضع الصيانة
رسالة الصيانة
IP exceptions (السوبر يدخل دائماً)
```

**APIs:**
```
GET  /api/admin/settings
PUT  /api/admin/settings
PUT  /api/admin/settings/payment
PUT  /api/admin/settings/shipping
PUT  /api/admin/settings/email
POST /api/admin/settings/test-email
PUT  /api/admin/settings/maintenance
```

---

## 6. مكونات مشتركة قابلة لإعادة الاستخدام

### 6.1 DataTable

```jsx
<DataTable
  columns={[
    { key: 'id',     label: 'رقم الطلب', sortable: true },
    { key: 'status', label: 'الحالة',    render: (val) => <StatusBadge status={val} /> },
    { key: 'total',  label: 'المبلغ',    render: (val) => `${val.toLocaleString()} جم` },
  ]}
  data={orders}
  loading={loading}
  pagination={{ page, total, limit, onChange: setPage }}
  selectable={true}
  bulkActions={[
    { label: 'تغيير الحالة', action: handleBulkStatus },
    { label: 'تصدير', action: handleExport },
  ]}
  onSearch={handleSearch}
  filters={<OrderFilters />}
/>
```

### 6.2 StatsCard

```jsx
<StatsCard
  title="إجمالي المبيعات"
  value="125,400 جم"
  change={+12}        // % التغيير
  period="هذا الشهر"
  icon={<ChartIcon />}
  color="green"
/>
```

### 6.3 ConfirmModal

```jsx
<ConfirmModal
  open={showConfirm}
  title="حذف المنتج"
  message="هل أنت متأكد من حذف هذا المنتج؟ لا يمكن التراجع."
  confirmLabel="حذف"
  confirmVariant="danger"
  onConfirm={handleDelete}
  onCancel={() => setShowConfirm(false)}
/>
```

### 6.4 ImageUpload

```jsx
<ImageUpload
  multiple={true}
  maxFiles={10}
  maxSize={5 * 1024 * 1024}  // 5MB
  accept="image/*"
  value={images}
  onChange={setImages}
  onMainChange={setMainImage}
/>
```

---

## 7. State Management

### 7.1 مقترح: Zustand أو Context + useReducer

```js
// Admin Auth Store
{
  user: { id, name, role, permissions[], brandId? },
  token: string,
  loading: boolean,
  login: (email, password) => Promise,
  logout: () => void,
  hasPermission: (permission) => boolean,
}

// Orders Store
{
  orders: Order[],
  total: number,
  loading: boolean,
  filters: { status, search, page, limit, sort },
  fetchOrders: (filters) => Promise,
  updateOrderStatus: (id, status, note) => Promise,
}
```

---

## 8. تسلسل التنفيذ (Implementation Order)

### Phase 1 — الأساس (أسبوع 1-2)
- [ ] إعداد الـ routing لـ `/admin/*`
- [ ] AdminLayout (Sidebar + Topbar)
- [ ] صفحة Login الأدمن
- [ ] AdminAuthContext + useAdminAuth
- [ ] AdminRoute Guard
- [ ] permissions.js + RoleGuard
- [ ] DataTable component
- [ ] StatsCard component
- [ ] Overview page
- [ ] Orders List page
- [ ] Order Detail page

### Phase 2 — المنتجات والمخزون (أسبوع 3-4)
- [ ] Products List
- [ ] Product Form (إضافة/تعديل)
- [ ] Image Upload component
- [ ] Variants system
- [ ] Categories (شجرة + drag & drop)
- [ ] Inventory page
- [ ] Stock movement history

### Phase 3 — العملاء والتقارير (أسبوع 5-6)
- [ ] Customers List
- [ ] Customer Detail
- [ ] Analytics Dashboard
- [ ] Charts integration (Recharts أو Chart.js)
- [ ] Export functionality

### Phase 4 — الإدارة (أسبوع 7-8)
- [ ] Promotions (Coupons + Banners)
- [ ] Brands management
- [ ] Users management
- [ ] Roles & Permissions UI
- [ ] Settings pages

---

## 9. Notes للـ Backend

```
Base URL: /api/admin/...
Auth Header: Authorization: Bearer <token>

Common Response Format:
{
  success: boolean,
  data: any,
  message?: string,
  pagination?: { page, limit, total, totalPages }
}

Error Format:
{
  success: false,
  error: { code, message, details? }
}

Common Error Codes:
401 - Unauthorized (token invalid/expired)
403 - Forbidden (no permission)
404 - Not Found
422 - Validation Error
500 - Server Error
```

---

## 10. ملاحظات UX مهمة

1. **كل الجداول** تدعم pagination + بحث + فلاتر
2. **كل الحذف** يمر بـ ConfirmModal
3. **كل الـ Forms** عندها validation واضح
4. **الـ Loading states** موجودة في كل مكان (skeleton loaders)
5. **الـ Error states** تعرض رسالة واضحة + زر إعادة المحاولة
6. **الـ Success actions** تعرض toast notification
7. **الصلاحيات** تخفي/تظهر الأزرار والأقسام بشكل ديناميكي
8. **الـ Brand user** يرى نفس الواجهة بس المحتوى محدود لبياناته
9. **Responsive** — الداشبورد يعمل على الـ tablet
10. **الـ Sidebar** قابل للطي (collapsed mode) على الشاشات الصغيرة

---

*آخر تعديل: November 2026*
*الإصدار: 1.0*
