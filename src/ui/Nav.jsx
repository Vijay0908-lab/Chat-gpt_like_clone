import { BsList } from "react-icons/bs";

function Nav({ value, toggleNav }) {
  console.log(value);
  return (
    <div className="flex items-center gap-3 p-4 border-b border-border">
      <button onClick={toggleNav}>{/* <BsList /> */}</button>
    </div>
  );
}

export default Nav;
