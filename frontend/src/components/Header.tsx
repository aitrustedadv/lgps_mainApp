export default function Header() {
  return (
    <header className="bg-white shadow-md py-4 px-6 fixed top-0 w-full flex justify-between items-center">
      <h1 className="text-2xl font-semibold text-indigo-600">Lifetime GPS</h1>
      <nav className="space-x-4">
        <a href="#" className="text-gray-600 hover:text-indigo-600">Home</a>
        <a href="#" className="text-gray-600 hover:text-indigo-600">About</a>
        <a href="#" className="text-gray-600 hover:text-indigo-600">Contact</a>
      </nav>
    </header>
  );
}
