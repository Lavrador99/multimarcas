import Button from '../../ui/Button';

const NotFound = () => (
  <div className="mx-auto max-w-xl px-4 py-24 text-center">
    <p className="font-display text-6xl">404</p>
    <p className="mt-4 text-muted">Esta página não existe ou o produto já não está no catálogo.</p>
    <div className="mt-8">
      <Button to="/catalog">Ver catálogo</Button>
    </div>
  </div>
);

export default NotFound;
