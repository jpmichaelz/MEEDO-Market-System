# Development Guidelines

## 🧠 General Principles

### Clean Architecture
- Maintain clear separation between layers (presentation, business logic, data)
- Dependencies should point inward (domain → application → infrastructure)
- Use dependency injection to promote loose coupling

### Separation of Concerns
- Each component/class should have a single responsibility
- Keep business logic separate from presentation logic
- Separate data access from business rules

### DRY Principle
- Extract common functionality into reusable components/services
- Use inheritance and composition appropriately
- Avoid code duplication through proper abstraction

### Modularity and Reusability
- Build small, focused components that can be composed
- Create utility functions for common operations
- Design services that can be easily extended

### Readability and Maintainability
- Write self-documenting code with clear naming conventions
- Use consistent formatting and style
- Add meaningful comments only when necessary

## 📁 Folder Structure

### Laravel Backend

```
app/
├── Actions/                    # Business logic actions
├── Concerns/                   # Reusable traits
├── Console/Commands/           # Artisan commands
├── Enums/                      # Application enums
├── Exceptions/                 # Custom exception classes
├── Http/
│   ├── Controllers/            # HTTP controllers
│   ├── Middleware/             # Custom middleware
│   └── Requests/               # Form request validation
├── Models/                     # Eloquent models
├── Policies/                   # Authorization policies
├── Providers/                  # Service providers
├── Repositories/               # Data access layer
└── Services/                   # Business logic services
```

### React (Inertia) Frontend

```
resources/js/
├── components/                 # Reusable UI components
│   ├── ui/                    # Base UI components
│   └── forms/                 # Form components
├── hooks/                     # Custom React hooks
├── layouts/                   # Layout components
├── pages/                     # Page components
│   ├── Auth/                  # Authentication pages
│   ├── Dashboard/             # Dashboard pages
│   └── Vendor/                # Vendor-specific pages
├── services/                  # API service layer
├── types/                     # TypeScript type definitions
└── utils/                     # Utility functions
```

## ⚙️ Backend Guidelines (Laravel)

### Thin Controllers
- Controllers should only handle HTTP concerns
- Delegate business logic to services or actions
- Keep methods focused and small (max 15-20 lines)

```php
class VendorController extends Controller
{
    public function store(CreateVendorRequest $request, VendorService $service)
    {
        $vendor = $service->create($request->validated());
        
        return redirect()->route('vendors.show', $vendor)
            ->with('success', 'Vendor created successfully.');
    }
}
```

### Service Layer Architecture
- Create service classes for complex business logic
- Use dependency injection for service dependencies
- Keep services focused on specific domains

```php
class VendorService
{
    public function __construct(
        private VendorRepository $repository,
        private EventDispatcher $events
    ) {}
    
    public function create(array $data): Vendor
    {
        $vendor = $this->repository->create($data);
        $this->events->dispatch(new VendorCreated($vendor));
        
        return $vendor;
    }
}
```

### Repository Pattern
- Abstract data access logic from business logic
- Use interfaces for repository contracts
- Implement specific repository classes

```php
interface VendorRepositoryInterface
{
    public function create(array $data): Vendor;
    public function findById(int $id): ?Vendor;
    public function findByEmail(string $email): ?Vendor;
}

class VendorRepository implements VendorRepositoryInterface
{
    public function create(array $data): Vendor
    {
        return Vendor::create($data);
    }
    
    // ... other methods
}
```

### Form Request Validation
- Create dedicated form request classes for validation
- Include both validation rules and custom error messages
- Use array-based validation rules for consistency

```php
class CreateVendorRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:vendors'],
            'phone' => ['required', 'string', 'max:20'],
        ];
    }
    
    public function messages(): array
    {
        return [
            'email.unique' => 'A vendor with this email already exists.',
        ];
    }
}
```

### Eloquent ORM Best Practices
- Use mass assignment protection with `$fillable`
- Define relationships with proper return types
- Use eager loading to prevent N+1 queries
- Implement proper model casting

```php
class Vendor extends Model
{
    protected $fillable = [
        'name',
        'email',
        'phone',
        'status',
    ];
    
    protected function casts(): array
    {
        return [
            'status' => VendorStatus::class,
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
    
    public function stalls(): HasMany
    {
        return $this->hasMany(Stall::class);
    }
    
    public function activeStalls(): HasMany
    {
        return $this->hasMany(Stall::class)->where('status', 'active');
    }
}
```

### Database Relationships
- Use descriptive relationship method names
- Define foreign key constraints in migrations
- Use proper relationship types (hasOne, hasMany, belongsTo, etc.)

### API/Response Structure
- Use consistent response format
- Include proper HTTP status codes
- Return JSON responses with proper structure

```php
return response()->json([
    'success' => true,
    'data' => $vendor,
    'message' => 'Vendor created successfully',
], 201);
```

## 🔐 Security Best Practices

### Input Validation and Sanitization
- Always validate user input using Form Requests
- Use Laravel's built-in validation rules
- Sanitize data before storage

### CSRF Protection
- Use Laravel's CSRF middleware for all state-changing routes
- Include CSRF tokens in all forms
- Verify CSRF tokens for API requests

### Authentication & Authorization
- Use Laravel's built-in authentication features
- Implement policies for resource authorization
- Use gates for general authorization checks

```php
class VendorPolicy
{
    public function update(User $user, Vendor $vendor): bool
    {
        return $user->id === $vendor->user_id || $user->isAdmin();
    }
    
    public function delete(User $user, Vendor $vendor): bool
    {
        return $user->isAdmin();
    }
}
```

### Password Hashing
- Never store plain text passwords
- Use Laravel's built-in `Hash` facade
- Implement password strength requirements

### Environment Variable Usage
- Store sensitive data in `.env` files
- Access environment variables through config files
- Never expose environment variables in frontend code

### XSS and SQL Injection Prevention
- Use Eloquent ORM or Query Builder for database operations
- Escape output in Blade templates using `{{ }}`
- Use Laravel's built-in CSRF protection

## ⚛️ Frontend Guidelines (React + Inertia)

### Functional Components and Hooks
- Use functional components exclusively
- Prefer hooks over class components
- Use custom hooks for reusable logic

```tsx
const useVendorStalls = (vendorId: number) => {
    const [stalls, setStalls] = useState<Stall[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        fetchVendorStalls(vendorId)
            .then(setStalls)
            .catch(setError)
            .finally(() => setLoading(false));
    }, [vendorId]);
    
    return { stalls, loading, error };
};
```

### Component Modularization
- Create small, focused components
- Use composition over inheritance
- Extract reusable logic into custom hooks

### Custom Hooks Usage
- Create custom hooks for complex state logic
- Use descriptive hook names starting with `use`
- Keep hooks focused on single concerns

### State Management Practices
- Use local state for component-specific data
- Use Inertia props for shared application state
- Implement proper loading and error states

```tsx
const VendorDashboard = ({ vendor }: PageProps) => {
    const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
    const { stalls, loading, error } = useVendorStalls(vendor.id);
    
    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;
    
    return (
        <div>
            <StallList stalls={stalls} onSelect={setSelectedStall} />
            {selectedStall && <StallDetails stall={selectedStall} />}
        </div>
    );
};
```

### API Service Layer
- Create service functions for API calls
- Use proper error handling and loading states
- Implement request/response interceptors

```tsx
// services/vendorService.ts
export const createVendor = async (data: CreateVendorData): Promise<Vendor> => {
    const response = await router.post('/vendors', data);
    return response.props.vendor as Vendor;
};

export const updateVendor = async (id: number, data: UpdateVendorData): Promise<Vendor> => {
    const response = await router.put(`/vendors/${id}`, data);
    return response.props.vendor as Vendor;
};
```

### Error and Loading Handling
- Implement proper loading states for async operations
- Display user-friendly error messages
- Use toast notifications for feedback

### Proper Inertia Usage
- Use Inertia links and forms for navigation
- Implement proper prop passing and validation
- Handle back navigation correctly

```tsx
const VendorForm = ({ vendor }: PageProps) => {
    const { data, setData, post, processing, errors } = useForm({
        name: vendor?.name || '',
        email: vendor?.email || '',
        phone: vendor?.phone || '',
    });
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(vendor ? `/vendors/${vendor.id}` : '/vendors');
    };
    
    return (
        <form onSubmit={handleSubmit}>
            <Input
                value={data.name}
                onChange={(e) => setData('name', e.target.value)}
                error={errors.name}
                label="Name"
            />
            {/* ... other fields */}
            <Button type="submit" disabled={processing}>
                {processing ? 'Saving...' : 'Save Vendor'}
            </Button>
        </form>
    );
};
```

## 🎨 Styling & UI/UX

### Design System
- Define consistent color palette
- Use standardized typography scale
- Implement spacing system

```css
/* colors.css */
:root {
    --color-primary: #3b82f6;
    --color-primary-dark: #2563eb;
    --color-secondary: #6b7280;
    --color-success: #10b981;
    --color-error: #ef4444;
    --color-warning: #f59e0b;
}

/* typography.css */
:root {
    --font-size-xs: 0.75rem;
    --font-size-sm: 0.875rem;
    --font-size-base: 1rem;
    --font-size-lg: 1.125rem;
    --font-size-xl: 1.25rem;
    --font-size-2xl: 1.5rem;
}

/* spacing.css */
:root {
    --space-1: 0.25rem;
    --space-2: 0.5rem;
    --space-3: 0.75rem;
    --space-4: 1rem;
    --space-6: 1.5rem;
    --space-8: 2rem;
}
```

### Responsive Design (Mobile-First)
- Start with mobile layouts and progressively enhance
- Use CSS Grid and Flexbox for layouts
- Implement proper breakpoints

```css
.container {
    width: 100%;
    padding: 0 1rem;
}

@media (min-width: 640px) {
    .container {
        max-width: 640px;
        margin: 0 auto;
    }
}

@media (min-width: 1024px) {
    .container {
        max-width: 1024px;
    }
}
```

### Accessibility Considerations
- Use semantic HTML elements
- Implement proper ARIA labels
- Ensure keyboard navigation
- Maintain color contrast ratios

### Reusable UI Components
- Create component library for common UI patterns
- Use consistent component APIs
- Implement proper component documentation

```tsx
interface ButtonProps {
    variant: 'primary' | 'secondary' | 'danger';
    size: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    children: React.ReactNode;
    onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    children,
    onClick,
}) => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md transition-colors';
    const variantClasses = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        danger: 'bg-red-600 text-white hover:bg-red-700',
    };
    const sizeClasses = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    };
    
    return (
        <button
            className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
            disabled={disabled || loading}
            onClick={onClick}
        >
            {loading && <LoadingSpinner className="mr-2" />}
            {children}
        </button>
    );
};
```

### Consistent Layout Structure
- Use layout components for page structure
- Implement consistent navigation patterns
- Maintain consistent header and footer designs

## 🚀 Performance Optimization

### Lazy Loading
- Implement lazy loading for images and components
- Use React.lazy() for code splitting
- Load data on demand when possible

```tsx
const VendorDashboard = lazy(() => import('./pages/Vendor/Dashboard'));
const StallManagement = lazy(() => import('./pages/Vendor/StallManagement'));

const App = () => (
    <Router>
        <Suspense fallback={<LoadingSpinner />}>
            <Routes>
                <Route path="/vendor/dashboard" element={<VendorDashboard />} />
                <Route path="/vendor/stalls" element={<StallManagement />} />
            </Routes>
        </Suspense>
    </Router>
);
```

### Asset Optimization
- Optimize images for web (WebP format)
- Minimize bundle size through tree shaking
- Use CDN for static assets

### Pagination
- Implement pagination for large datasets
- Use cursor-based pagination for infinite scroll
- Cache paginated results appropriately

```php
// In controller
$vendors = Vendor::query()
    ->with(['stalls'])
    ->paginate(15);

return Inertia::render('Vendor/Index', [
    'vendors' => $vendors,
]);
```

### Backend Caching
- Use Redis for application caching
- Implement query result caching
- Cache frequently accessed data

```php
// Cache vendor statistics for 1 hour
$statistics = Cache::remember('vendor.statistics', 3600, function () {
    return [
        'total_vendors' => Vendor::count(),
        'active_vendors' => Vendor::where('status', 'active')->count(),
        'total_stalls' => Stall::count(),
    ];
});
```

## ✅ Output Rules

### Code Generation Standards

#### Clean
- Follow established coding conventions
- Use consistent formatting and style
- Remove unused code and dependencies
- Implement proper error handling

#### Complete
- Include all necessary imports and dependencies
- Provide full implementation without placeholders
- Add proper type definitions
- Include comprehensive error handling

#### Production-Ready
- Write code that handles edge cases
- Implement proper validation and security measures
- Include appropriate logging and monitoring
- Follow performance best practices

#### No Unnecessary Explanations
- Focus on code implementation
- Avoid inline comments that explain obvious logic
- Use self-documenting code with clear naming
- Keep documentation separate from implementation

### Code Review Checklist
- [ ] Code follows established patterns and conventions
- [ ] Proper error handling is implemented
- [ ] Security best practices are followed
- [ ] Performance considerations are addressed
- [ ] Code is tested and documented
- [ ] No hardcoded values or magic numbers
- [ ] Proper logging and monitoring is in place
