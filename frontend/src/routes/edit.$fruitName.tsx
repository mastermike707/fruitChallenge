import { createFileRoute, Link } from '@tanstack/react-router';
import FruitForm from '@/components/FruitForm';

export const Route = createFileRoute('/edit/$fruitName')({
  // Custom component definition
  component: EditOrCreateFruit,
});

function EditOrCreateFruit() {
  const { fruitName } = Route.useParams();
  const isCreation = fruitName === 'new';
  
  return (
    <div style={{ padding: '20px' }}>
      <Link to="/" style={{ color: 'blue', textDecoration: 'underline', marginBottom: '15px', display: 'block' }}>
        Back to Fruit List
      </Link>
      <h1 style={{ fontSize: '2em', marginBottom: '20px' }}>
        {isCreation ? 'Create New Fruit' : `Edit Fruit: ${fruitName}`}
      </h1>
      <FruitForm fruitName={fruitName} />
    </div>
  );
}