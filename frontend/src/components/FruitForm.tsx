import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { createFruit, updateFruit, getFruitByName  } from '@/utils/api';
import type {Fruit} from '@/utils/api';
import { useNavigate } from '@tanstack/react-router';

interface FruitFormProps {
  fruitName: string;
}

const colors = ['red', 'green', 'yellow', 'blue', 'orange', 'purple', 'brown']; // Subset of colors for simplicity

export default function FruitForm({ fruitName }: FruitFormProps) {
  const isEditing = fruitName !== 'new';
  const { data: fruit, isLoading, isError, error } = useQuery<Fruit, Error>({
    queryKey: ['fruits', fruitName],
    queryFn: () => getFruitByName(fruitName),
    enabled: isEditing,
    staleTime: Infinity,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (fruitData: Fruit) => {
      if (isEditing) {
        return updateFruit(fruitName, fruitData);
      } else {
        return createFruit(fruitData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fruits'] });
      // Navigate back to the list after success
      navigate({ to: '/' });
    },
    onError: (error) => {
      console.error('Operation failed:', error);
      alert(`Failed to ${isEditing ? 'update' : 'create'} fruit.`);
    },
  });


  if (isLoading && isEditing) {
    return <div style={{ padding: '20px' }}>Loading fruit data...</div>;
  }
  
  if (isError && isEditing) {
    return <div style={{ padding: '20px', color: 'red' }}>An error occurred while fetching fruit: {error.message || 'Unknown error'}</div>;
  }

  const initialFruit = fruit;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    const nameInput = form.elements.namedItem('name') as HTMLInputElement;
    const name = nameInput.value.trim();

    // Collect selected colors by iterating over known color options and checking the input element state
    const selectedColors: Array<string> = [];
    colors.forEach(color => {
      // We rely on the input elements having the id set to `color-${color}`, which can be accessed via form.elements.namedItem
      const checkbox = form.elements.namedItem(`color-${color}`) as HTMLInputElement;
      if (checkbox.checked) {
        selectedColors.push(color);
      }
    });

    const inSeasonInput = form.elements.namedItem('in-season') as HTMLInputElement;
    const inSeason = inSeasonInput.checked;

    if (!name || selectedColors.length === 0) {
        alert('Please provide a name and at least one color.');
        return;
    }

    const fruitData: Fruit = {
        name: name,
        colors: selectedColors,
        in_season: inSeason,
    };
    
    mutation.mutate(fruitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
        <input
          type="text"
          id="name"
          defaultValue={initialFruit?.name || ''}
          name="name"
          disabled={isEditing || mutation.isPending}
          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
          required
        />
        {isEditing && <p className="text-xs text-gray-500 mt-1">Name cannot be changed during edit.</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Colors (Select all that apply)</label>
        <div className="flex flex-wrap gap-4">
          {colors.map(color => (
            <div key={color} className="flex items-center">
              <input
                id={`color-${color}`}
                type="checkbox"
                value={color}
                defaultChecked={initialFruit?.colors.includes(color) || false}
                disabled={mutation.isPending}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <label htmlFor={`color-${color}`} className="ml-2 capitalize text-sm text-gray-700">{color}</label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center">
        <input
          id="in-season"
          type="checkbox"
          name="in-season"
          defaultChecked={initialFruit?.in_season ?? false}
          disabled={mutation.isPending}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
        />
        <label htmlFor="in-season" className="ml-2 text-sm font-medium text-gray-700">In Season</label>
      </div>

      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
      >
        {mutation.isPending ? 'Processing...' : isEditing ? 'Update Fruit' : 'Add Fruit'}
      </button>
      {mutation.isError && <p className="text-red-500 text-sm mt-2">Error performing operation.</p>}
    </form>
  );
}