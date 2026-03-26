# Detailed Testing Guide for Client-Side Caching

## Prerequisites

- Laravel development server running (`php artisan serve`)
- Head role user account
- Modern browser with DevTools

---

## 🧪 Test 1: Basic Cache Functionality

### Step 1: Initial Load

1. **Open**: `http://localhost:8000/head/caching-demo`
2. **Open DevTools**: Press F12 → Network tab
3. **Clear Network**: Click "Clear" button (🚫 icon)
4. **Observe**: You should see multiple network requests for:
    - `/head/manage-users` (users list)
    - Individual user requests (if any selected)
    - `/api/roles` (user roles)

### Step 2: Cache Hit Verification

1. **Navigate away**: Go to another page (e.g., `/head/dashboard`)
2. **Navigate back**: Return to `/head/caching-demo`
3. **Check Network**: You should see **NO new requests** for cached data
4. **Expected**: Data loads instantly from memory cache

### Step 3: Cache Expiration Test

1. **Wait 2 minutes** (users list cache expires)
2. **Refresh page**: F5 or browser refresh
3. **Observe Network**: `/head/manage-users` request should appear again
4. **Expected**: Fresh data fetched, cache reset

---

## 🧪 Test 2: localStorage Persistence

### Step 1: Individual User Caching

1. **Click any user** in the list to view details
2. **Open DevTools**: Application tab → Local Storage
3. **Search for**: `meedo_cache_user_` prefix
4. **Expected**: See cached user data with timestamp

### Step 2: Browser Refresh Test

1. **Select a user** to load their details
2. **Close browser completely** (all tabs)
3. **Reopen browser** and go to `/head/caching-demo`
4. **Click same user**
5. **Check Network**: Should be **NO request** for that user
6. **Expected**: Data loads instantly from localStorage

### Step 3: localStorage Expiration

1. **Note current time**
2. **Wait 1 hour** (user localStorage expires)
3. **Refresh and select user**
4. **Check Network**: Should see API request for user data
5. **Expected**: Fresh data fetched and re-cached

---

## 🧪 Test 3: Cache Invalidation

### Step 1: Update Operation

1. **Select a user** from the list
2. **Click "Quick Update"** button
3. **Observe Network**: Should see:
    - PUT request to `/head/users/{id}`
    - Followed by GET request to `/head/manage-users` (cache invalidation)
4. **Check UI**: User name should show "(Updated)" suffix

### Step 2: Delete Operation

1. **Select a user** you want to delete
2. **Click "Delete"** button
3. **Confirm deletion** in the dialog
4. **Observe Network**: Should see:
    - DELETE request to `/head/users/{id}`
    - Followed by GET request to `/head/manage-users`
5. **Expected**: User disappears from list, cache refreshed

### Step 3: localStorage Cleanup

1. **Before deletion**: Check localStorage for `meedo_cache_user_{id}`
2. **After deletion**: localStorage entry should be removed
3. **Expected**: No stale user data remaining

---

## 🧪 Test 4: Pagination Caching

### Step 1: Page Navigation

1. **Go to page 2** using pagination controls
2. **Check Network**: Should see request with `?page=2`
3. **Go back to page 1**
4. **Go to page 2 again**
5. **Expected**: No network request (page 2 cached)

### Step 2: Cache Preservation

1. **Navigate to page 2**
2. **Go to another page** (e.g., dashboard)
3. **Return to caching demo**
4. **Expected**: Still on page 2, data loaded from cache

---

## 🧪 Test 5: Manual Cache Controls

### Step 1: Refresh Users

1. **Click "Refresh Users"** button
2. **Observe Network**: Should see fresh `/head/manage-users` request
3. **Check Toast**: "Refreshing users list..." message appears
4. **Expected**: Cache manually invalidated and refreshed

### Step 2: Refresh All

1. **Click "Refresh All"** button
2. **Observe Network**: Should see requests for:
    - Users list
    - User roles
3. **Check Toast**: "Refreshing all cached data..." message
4. **Expected**: All related caches refreshed

### Step 3: Clear Cache

1. **Click "Clear Cache"** button
2. **Check localStorage**: All `meedo_cache_` entries removed
3. **Navigate away and back**
4. **Expected**: All data fetched fresh from API

---

## 🧪 Test 6: React Query DevTools

### Step 1: Access DevTools

1. **Scroll to bottom** of caching demo page
2. **Click React Query icon** (should be visible in development)
3. **DevTools panel opens** showing query state

### Step 2: Inspect Query State

1. **Look at "users" query**: Should show `fresh: true` or `stale: false`
2. **Check individual user queries**: Should show their status
3. **Observe "user_roles" query**: Should show longer cache time
4. **Expected**: Visual representation of cache state

### Step 3: Monitor Cache Changes

1. **Keep DevTools open**
2. **Perform update/delete operation**
3. **Watch queries**: Should see them become invalid and refetch
4. **Expected**: Real-time cache state visualization

---

## 🧪 Test 7: Performance Measurement

### Step 1: Measure Load Times

1. **Open DevTools** → Performance tab
2. **Start recording** (circle button)
3. **Navigate to caching demo** (fresh load)
4. **Stop recording**
5. **Note load time**: Should be ~500ms-2s (API dependent)

### Step 2: Measure Cached Load

1. **Navigate away and back** to caching demo
2. **Start new recording**
3. **Observe load**: Should be ~50-200ms (cache hit)
4. **Expected**: 5-10x faster than fresh load

### Step 3: Network Request Count

1. **Clear Network tab**
2. **Perform 10 page navigations** (back and forth)
3. **Count requests**: Should be only 1-2 API calls
4. **Expected**: 80-90% reduction in network requests

---

## 🔍 Debugging Common Issues

### Issue: Cache Not Working

**Symptoms**: Every navigation shows network requests
**Solutions**:

1. Check React Query DevTools - are queries being created?
2. Verify QueryProvider wraps the app
3. Check browser console for errors
4. Ensure query keys are consistent

### Issue: Data Not Updating

**Symptoms**: Changes don't appear after mutations
**Solutions**:

1. Check mutation success/error handling
2. Verify invalidation queries match fetch queries
3. Check query key structure
4. Look for TypeScript errors in console

### Issue: localStorage Not Working

**Symptoms**: Data not persisting after refresh
**Solutions**:

1. Check browser storage quota
2. Verify localStorage is enabled
3. Look for security errors in console
4. Check for private/incognito mode

---

## ✅ Success Criteria

### Basic Functionality

- [ ] Initial load shows network requests
- [ ] Subsequent navigations show no requests
- [ ] Data loads instantly from cache
- [ ] Cache expires at expected times

### localStorage Persistence

- [ ] Individual users cached in localStorage
- [ ] Data persists across browser sessions
- [ ] localStorage expires at expected times
- [ ] Cleanup works on deletion

### Cache Invalidation

- [ ] Updates invalidate related queries
- [ ] Deletions remove stale cache
- [ ] Manual refresh works correctly
- [ ] Cache clear removes all data

### Performance

- [ ] Cached loads are 5-10x faster
- [ ] Network requests reduced by 60-80%
- [ ] UI remains responsive during operations
- [ ] No memory leaks or performance issues

---

## 📊 Expected Results Summary

| Test                | Expected Behavior                   | Verification Method    |
| ------------------- | ----------------------------------- | ---------------------- |
| Initial Load        | API requests visible                | Network tab            |
| Cache Hit           | No API requests                     | Network tab            |
| localStorage        | Data persists after browser restart | Application tab        |
| Update Invalidation | Fresh data after update             | Network + UI           |
| Delete Invalidation | User removed, cache cleared         | Network + localStorage |
| Manual Refresh      | Fresh data fetched                  | Network tab            |
| Performance         | 5-10x faster cached loads           | Performance tab        |

Follow this guide systematically to verify all aspects of the caching implementation are working correctly.
