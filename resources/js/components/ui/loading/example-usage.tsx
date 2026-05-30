import React from 'react';

import { useAsyncOperation } from '@/components/hooks';
import { 
  LoadingStateOverlay, 
  CardSkeleton,
  TableSkeleton,
  ListSkeleton,
  PhantomLoader
} from '@/components/ui/loading';
import { Spinner } from '@/components/ui/spinner';

// Example 1: Data fetching with useAsyncOperation
const UserList = () => {
  const { data: users, loading, error, execute } = useAsyncOperation(
    async () => {
      const response = await fetch('/api/users');
      if (!response.ok) throw new Error('Failed to fetch users');
      return response.json();
    }
  );

  React.useEffect(() => {
    execute();
  }, [execute]);

  if (loading) return <ListSkeleton items={5} />;
  if (error) return <div>Error: {error}</div>;
  if (!users) return null;

  return (
    <div className="space-y-2">
      {users?.map((user: { id: string; name: string }) => (
        <div key={user.id} className="p-3 border rounded">
          {user.name}
        </div>
      ))}
    </div>
  );
};

// Example 2: Form submission with loading overlay
const UserForm = () => {
  const [formData, setFormData] = React.useState({ name: '', email: '' });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Form submitted:', formData);
    } catch (error) {
      console.error('Submission failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LoadingStateOverlay isLoading={isSubmitting} message="Submitting form...">
      <form onSubmit={handleSubmit} className="space-y-4 p-6 border rounded">
        <input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Name"
          className="w-full p-2 border rounded"
        />
        <input
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="Email"
          className="w-full p-2 border rounded"
        />
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : 'Submit'}
        </button>
      </form>
    </LoadingStateOverlay>
  );
};

// Example 3: Card grid loading
const ProductGrid = () => {
  const { data: products, loading } = useAsyncOperation(async () => {
    const response = await fetch('/api/products');
    return response.json();
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {products?.map((product: { id: string; name: string; price: number }) => (
        <div key={product.id} className="border rounded p-4">
          <h3>{product.name}</h3>
          <p>${product.price}</p>
        </div>
      ))}
    </div>
  );
};

// Example 4: Table with loading state
const DataTable = () => {
  const { data: rows, loading } = useAsyncOperation(async () => {
    const response = await fetch('/api/data');
    return response.json();
  });

  return (
    <div className="border rounded">
      {loading ? (
        <TableSkeleton rows={8} />
      ) : (
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">Status</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows?.map((row: { id: string; name: string; status: string }) => (
              <tr key={row.id} className="border-b">
                <td className="p-2">{row.id}</td>
                <td className="p-2">{row.name}</td>
                <td className="p-2">{row.status}</td>
                <td className="p-2">
                  <button className="px-2 py-1 text-sm bg-blue-600 text-white rounded">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// Example 5: Structure-aware skeleton loading with PhantomLoader
const UserProfileCard = () => {
  const { data: user, loading } = useAsyncOperation(async () => {
    // Simulate user fetch
    await new Promise(resolve => setTimeout(resolve, 2000));
    return { name: 'John Doe', role: 'Software Engineer', bio: 'Building awesome web applications.' };
  });

  return (
    <PhantomLoader isLoading={loading} animation="shimmer" duration={1.5}>
      <div className="border rounded-xl p-6 bg-card space-y-4 max-w-sm">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center font-bold text-lg">
            {user?.name?.[0] ?? 'J'}
          </div>
          <div>
            <h4 className="font-semibold text-lg">{user?.name ?? 'John Doe'}</h4>
            <p className="text-sm text-muted-foreground">{user?.role ?? 'Role'}</p>
          </div>
        </div>
        <p className="text-sm text-foreground">{user?.bio ?? 'Biography description goes here...'}</p>
      </div>
    </PhantomLoader>
  );
};

export {
  UserList,
  UserForm,
  ProductGrid,
  DataTable,
  UserProfileCard,
};
