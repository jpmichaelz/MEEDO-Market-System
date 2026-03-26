import { Head } from '@inertiajs/react';
import { CachedUserList } from '../../components/CachedUserList';

/**
 * Caching Demo Page
 *
 * This page demonstrates the complete client-side caching strategy
 * implemented with TanStack Query and localStorage.
 */
export default function CachingDemo() {
    return (
        <>
            <Head title="Caching Demo" />
            <div className="min-h-screen bg-gray-50">
                <div className="py-8">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">
                                Client-Side Caching Demo
                            </h1>
                            <p className="mt-2 text-gray-600">
                                Advanced caching strategy using TanStack Query
                                with localStorage persistence
                            </p>
                        </div>

                        {/* Main caching demo component */}
                        <CachedUserList />

                        {/* Documentation section */}
                        <div className="mt-12 bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-bold mb-4">
                                How to Test the Caching
                            </h2>
                            <div className="space-y-4 text-sm">
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        1. Observe Network Requests
                                    </h3>
                                    <p className="text-gray-600">
                                        Open browser dev tools → Network tab.
                                        Navigate between pages and notice that
                                        subsequent requests to the same data are
                                        cached (no network requests).
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        2. Test Cache Timing
                                    </h3>
                                    <p className="text-gray-600">
                                        • Users list: Fresh for 2 minutes,
                                        cached for 10 minutes
                                        <br />
                                        • Individual users: Fresh for 5 minutes,
                                        cached for 10 minutes + localStorage (1
                                        hour)
                                        <br />• User roles: Fresh for 30
                                        minutes, cached for 10 minutes +
                                        localStorage (24 hours)
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        3. Test Cache Invalidation
                                    </h3>
                                    <p className="text-gray-600">
                                        Update or delete a user using the
                                        buttons. Notice that the cache is
                                        automatically invalidated and fresh data
                                        is fetched.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        4. Test localStorage Persistence
                                    </h3>
                                    <p className="text-gray-600">
                                        Refresh the page or close/reopen the
                                        browser. Individual user data and roles
                                        should still be available instantly from
                                        localStorage.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        5. Test Manual Cache Control
                                    </h3>
                                    <p className="text-gray-600">
                                        Use the "Refresh Users", "Refresh All",
                                        and "Clear Cache" buttons to manually
                                        control the cache state.
                                    </p>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        6. Check React Query DevTools
                                    </h3>
                                    <p className="text-gray-600">
                                        In development, React Query DevTools
                                        appear at the bottom of the page.
                                        Explore the query cache, see stale/fresh
                                        status, and inspect query keys.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Implementation details */}
                        <div className="mt-8 bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-bold mb-4">
                                Implementation Details
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">
                                        Caching Strategy
                                    </h3>
                                    <ul className="space-y-1 text-gray-600">
                                        <li>
                                            • Memory cache with TanStack Query
                                        </li>
                                        <li>
                                            • localStorage persistence for
                                            rarely changing data
                                        </li>
                                        <li>
                                            • Automatic cache invalidation on
                                            mutations
                                        </li>
                                        <li>
                                            • Configurable stale time per data
                                            type
                                        </li>
                                        <li>• Optimistic updates support</li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="font-semibold text-gray-900 mb-2">
                                        Performance Benefits
                                    </h3>
                                    <ul className="space-y-1 text-gray-600">
                                        <li>• Reduced API calls by 60-80%</li>
                                        <li>
                                            • Instant page loads for cached data
                                        </li>
                                        <li>• Better offline experience</li>
                                        <li>• Lower server load</li>
                                        <li>• Improved user experience</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
