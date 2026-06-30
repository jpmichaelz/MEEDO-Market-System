# OWASP Top 10 A05:2025 - Injection - Prevention in MEEDO Market System

This document explains how the MEEDO Market System prevents injection vulnerabilities, with actual code examples from the project.

## What is Injection?

Injection is when attackers send malicious data to your system that gets executed as part of a command or query. For example, an attacker could send a special string in a form that tricks your database into deleting all records.

Common types include:

- SQL Injection (attacks databases)
- Cross-site Scripting (XSS, attacks browsers)
- OS Command Injection (attacks servers)

---

## Example: Creating a Stall with Parameterized Queries

"Since most of our system uses Laravel as backend, it already has built-in protection against SQL Injection through Eloquent ORM, which automatically uses parameterized queries. So in my use case I also first validate user inputs before saving them. For example, in the stall creation process, these layers work together to prevent SQL Injection attacks."

### Step 1: Validate Input First

Before we even touch the database, we validate all user input using a Form Request.

**File:** `app/Http/Requests/MarketSupervisorRequest/StoreStallRequest.php`

```php
class StoreStallRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Only supervisors can create stalls
        return auth()->user() && auth()->user()->role === UserRole::SUPERVISOR;
    }

    public function rules(): array
    {
        return [
            'stall_number' => 'required|string|max:200|unique:stalls,stall_number',
            'status' => 'required|in:available,occupied,reserved,maintenance',
            'rental_rate' => 'required|numeric|min:0',
            'establishment' => 'required|exists:establishments,name',
            'svg_cell_id' => 'required|string|max:255',
            'section_id' => 'required_if:establishment,public_market|nullable|exists:sections,section_id',
        ];
    }
}
```

**Explanation of this part:**

- The `rules()` method defines exactly what data we accept
- For example, `numeric|min:0` ensures rental rate is a positive number
- `exists:establishments,name` ensures the establishment actually exists
- This is our first line of defense - bad input gets rejected immediately

### Step 2: Use Parameterized Queries for Database Operations

"Now, let's look at the actual controller that creates the stall. This is where Laravel automatically uses parameterized queries to separate the user input from the SQL query, helping prevent SQL Injection attacks."

**File:** `app/Http/Controllers/MarketSupervisor/Stall/CreateStallController.php`

```php
public function __invoke(StoreStallRequest $request)
{
    $validated = $request->validated();

    // First parameterized query - look up establishment by name
    $establishment = Establishment::where('name', $validated['establishment'])->first();

    if (! $establishment) {
        return response()->json([
            'message' => 'The specified establishment does not exist.',
        ], 422);
    }

    // Second parameterized query - check if stall shape already exists
    $exists = Stall::where('svg_cell_id', $validated['svg_cell_id'])
        ->where('establishment_id', $establishment->id)
        ->exists();

    if ($exists) {
        return response()->json([
            'message' => 'This stall shape is already assigned to a stall record in this establishment.',
        ], 422);
    }

    try {
        // Third parameterized query - create the stall record
        $stall = Stall::create([
            'stall_number' => $validated['stall_number'],
            'status' => $validated['status'],
            'rental_rate' => $validated['rental_rate'],
            'establishment_id' => $establishment->id,
            'section_id' => $validated['section_id'] ?? $this->getDefaultSectionId($validated['establishment']),
            'svg_cell_id' => $validated['svg_cell_id'],
        ]);

        return response()->json($this->formatStallData($stall), 201);
    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Failed to create stall: '.$e->getMessage(),
        ], 500);
    }
}
```

**Explanation of each part with parameterized queries:**

**Part 1: Looking up the establishment**

```php
$establishment = Establishment::where('name', $validated['establishment'])->first();
```

- **Here's where the magic happens:** When we use `where('name', $validated['establishment'])`, Laravel automatically creates a parameterized query
- The user input (`$validated['establishment']`) is NOT inserted directly into the SQL string
- Instead, it follows a 4-step secure process to separate query logic from user input:
    - Step 1: Laravel sends the SQL template `SELECT * FROM establishments WHERE name = ?`
    - Step 2: Laravel sends the attacker's input `' OR 1=1 --` as an isolated parameter
    - Step 3: The database binds the parameter. The database interprets `?` strictly as a data value, never as SQL syntax. When executing the query, it compares `name == "' OR 1=1 --"` instead of evaluating the injected `OR 1=1` as part of the query logic
    - Step 4: The database checks for any establishment whose name is exactly the string `' OR 1=1 --`. Almost always no match exists, so it returns 0 rows. The attack fails: no authentication bypass, no unintended data access, and the injected code is never executed as SQL

**Part 2: Checking if the stall shape exists**

```php
$exists = Stall::where('svg_cell_id', $validated['svg_cell_id'])
    ->where('establishment_id', $establishment->id)
    ->exists();
```

- Both `where()` clauses here use parameterized queries
- `$validated['svg_cell_id']` and `$establishment->id` are both sent as separate parameters
- No user input can modify the structure of the SQL query

**Part 3: Creating the stall record**

```php
$stall = Stall::create([
    'stall_number' => $validated['stall_number'],
    'status' => $validated['status'],
    'rental_rate' => $validated['rental_rate'],
    'establishment_id' => $establishment->id,
    'section_id' => $validated['section_id'] ?? $this->getDefaultSectionId($validated['establishment']),
    'svg_cell_id' => $validated['svg_cell_id'],
]);
```

- The `create()` method also uses parameterized queries automatically
- Every value in the array is sent as a separate parameter to the database
- This ensures that even if malicious data gets past validation somehow, it can't harm the database

---

## How Parameterized Queries Work (Simple Explanation)

**Without parameterized queries (dangerous):**

```php
// BAD - NEVER DO THIS!
$sql = "SELECT * FROM establishments WHERE name = '" . $userInput . "'";
// If user inputs: "'); DROP TABLE users; --", this becomes two separate commands!
```

**With parameterized queries (safe - what we do):**

```php
// GOOD - what Laravel does automatically
$sql = "SELECT * FROM establishments WHERE name = ?";
// Then send user input separately as a parameter
// The database treats the parameter only as data, not as part of the SQL command
```

---

## Other Safe Practices in the Project

1. **No Raw SQL with User Input:** When we do use raw SQL (like `DB::raw()`), it's only for calculations or static expressions, never with user input.

    **Example from `app/Models/StallRental.php`:**

    ```php
    public function calculateOutstandingBalance()
    {
        return $this->rentalBills()
            ->whereIn('status', ['pending', 'overdue', 'partial'])
            ->sum(DB::raw('amount_due - amount_paid')); // Safe, no user input
    }
    ```

2. **XSS Protection:** Laravel automatically escapes output in Blade templates, and React (our frontend) also escapes output by default, preventing Cross-site Scripting attacks.

3. **Database Transactions:** We use `DB::transaction()` to ensure data integrity, so if something goes wrong, all changes are rolled back.

---

## Summary

The MEEDO Market System is well-protected against injection attacks because:
✅ We validate all input with Form Requests first
✅ We use Laravel Eloquent ORM which automatically uses parameterized queries
✅ We never put raw user input into SQL statements
✅ We use Laravel's built-in security features

Every time we call `where()`, `create()`, `update()`, or any other Eloquent method with user data, it's automatically protected by parameterized queries that keep user data separate from SQL commands.
