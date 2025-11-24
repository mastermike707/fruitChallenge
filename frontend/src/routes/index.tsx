import { createFileRoute } from '@tanstack/react-router';
import FruitList from '@/components/FruitList';

// The index route simply renders the main component.
// All filtering/searching logic is handled internally by FruitList.tsx
export const Route = createFileRoute('/')({
    component: Index,
});

function Index() {
    return (
        <FruitList />
    );
}