# Caching Enhancement Implementation Plan

## Overview

This document outlines the comprehensive caching strategy for MEEDO Market System, focusing on **instant navigation, **fast loads, **scalability, and **reliability.

---

## 🎯 Goals

- **Instant navigation** - Pages load immediately from cache
- **Fast initial loads** - Optimistic UI with stale-while-revalidate
- **Scalable architecture** - Works with growing user base
- **Reliable data** - Proper cache invalidation

---

## Phase 1: High Priority (Quick Wins - Implement Immediately)

### ✅ Already Implemented

- [x] React Query with proper stale-while-revalidate
- [x] Dashboard backend caching with automatic invalidation
- [x] Removed redundant localStorage caching
- [x] QueryClient with SSR-safe configuration

---

## Phase 2: High Priority (Next Up)

### 2.1 Background Prefetching on Navigation Links

**Goal:** Prefetch data when user hovers/navigates near links

- Use Inertia Link with React Query prefetch
- Prefetch on hover, focus, or visible in viewport

**Files to Create/Modify:**

- `resources/js/components/nav-main.tsx` - Add prefetch to sidebar links
- `resources/js/hooks/usePrefetchOnHover.tsx - New hook

---

```typescript
// Example prefetch hook
import { usePrefetchQuery } from './useApiData';
import { useEffect, useRef } from 'react';

export function usePrefetchOnHover(queryKey, fetcher) {
    const { prefetch } = usePrefetchQuery();
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const handlePrefetch = () => prefetch(queryKey, fetcher);
        el.addEventListener('mouseenter', handlePrefetch);
        el.addEventListener('focus', handlePrefetch);

        return () => {
            el.removeEventListener('mouseenter', handlePrefetch);
            el.removeEventListener('focus', handlePrefetch);
        };
    }, [queryKey, fetcher, prefetch]);

    return ref;
}
```

---

### 2.2 Static Reference Data Caching

**Goal:** Cache rarely-changing data indefinitely

- Establishments
- Sections
- Locations
- User roles/permissions

**Files to Create/Modify:**

- `app/Services/Cache/ReferenceDataCacheService.php` - New
- Update `HandleInertiaRequests.php` - Share from cache
- Create `app/Observers/ReferenceDataObserver.php` - New

**Example:**

```php
// ReferenceDataCacheService.php
class ReferenceDataCacheService
{
    public function getEstablishments()
    {
        return Cache::rememberForever('reference.establishments', fn() => Establishment::all());
    }

    public function getSections()
    {
        return Cache::rememberForever('reference.sections', fn() => Section::all());
    }

    public function clear($type = null)
    {
        if ($type) Cache::forget("reference.$type");
        else Cache::forget('reference.establishments');
        else Cache::forget('reference.sections');
    }
}
```

---

### 2.3 Inertia InitialData → React Query Hydration

**Goal:** Use server-rendered props as initialData for React Query

- No loading spinner on first load
- Instant page loads
- Stale-while-revalidate still works

**Files to Modify:**

- All page components to use initialData

**Example:**

```typescript
// In Dashboard.tsx
const { data: stats } = useApiQuery(
    ['dashboard', 'stats'],
    fetchDashboardStats,
    {
        initialData: page.props.stats, // From Inertia
    },
);
```

---

## Phase 3: Medium Priority

### 3.1 More Backend Cache Services

**Goal:** Cache frequently accessed data on backend

- Vendors list
- Stalls list
- Rental applications

**Files to Create:**

- `app/Services/Cache/VendorCacheService.php`
- `app/Services/Cache/StallCacheService.php`
- `app/Services/Cache/RentalApplicationCacheService.php`

---

### 3.2 Model Observers for All Cached Models

**Goal:** Auto-invalidate cache when models change

- VendorObserver
- StallObserver
- RentalApplicationObserver
- RentalPaymentObserver

---

### 3.3 Optimistic Updates

**Goal:** UI updates immediately before API call completes

- Faster perceived performance
- Better UX

**Example:**

```typescript
// Optimistic update in useApiMutation
onMutate: async (variables) => {
  await queryClient.cancelQueries({ queryKey });
  const previousData = queryClient.getQueryData(queryKey);
  queryClient.setQueryData(queryKey, (old) => [...old, variables]);
  return { previousData };
},
onError: (err, variables, context) => {
  queryClient.setQueryData(queryKey, context.previousData);
}
```

---

## Phase 4: Low Priority (Nice to Have)

### 4.1 PWA Workbox Configuration

**Goal:** Better static asset caching

- Configure runtime caching for API
- Offline support

**Files to Modify:**

- `vite.config.ts` - Enhance VitePWA config

---

### 4.2 Cache Warming Command

**Goal:** Pre-populate cache on deployment

- Artisan command to warm frequently accessed data

**Example:**

```php
// app/Console/Commands/WarmCache.php
class WarmCache extends Command
{
    public function handle()
    {
        $this->info('Warming cache...');
        app(DashboardCacheService::class)->getStats();
        app(ReferenceDataCacheService::class)->getEstablishments();
        // ... more
    }
}
```

---

## 📊 Recommended Default Cache Times

| Data Type             | Stale Time        | GC Time |
| --------------------- | ----------------- | ------- |
| Dashboard Stats       | 5 mins            | 10 mins |
| Vendors List          | 2 mins            | 5 mins  |
| Stalls Map            | 5 mins            | 10 mins |
| Static Reference Data | Forever (infinite | Forever |
| User Profile          | 10 mins           | 30 mins |

---

## 🔄 Cache Invalidation Strategy

1. **Backend:** Model observers invalidate on create/update/delete
2. **Frontend:** Mutations invalidate queries
3. **Pattern:** Stale-while-revalidate
4. **Manual:** User-initiated refresh

---

## 🚀 Quick Start Checklist

- [ ] Add prefetching to navigation
- [ ] Cache static reference data
- [ ] Hydrate React Query from Inertia props
- [ ] Add more cache services
- [ ] Add optimistic updates
- [ ] Configure PWA
- [ ] Cache warming command

---

## 📈 Expected Results After Implementation

- \*\*Navigation feels instant (cache hits)
- \*\*No loading spinners on cached pages
- \*\*Fewer API calls (80% reduction
- \*\*Better offline support
- \*\*Scales to thousands of users
