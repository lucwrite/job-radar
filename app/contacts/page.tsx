import NavBar from "@/components/NavBar";
import ContactsApp from "@/components/ContactsApp";

export default function Contacts() {
  return (
    <>
      <NavBar active="contacts" />
      <ContactsApp />
    </>
  );
}
