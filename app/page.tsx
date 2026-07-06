import NavBar from "@/components/NavBar";
import JobRadarApp from "@/components/JobRadarApp";

export default function Home() {
  return (
    <>
      <NavBar active="jobs" />
      <JobRadarApp />
    </>
  );
}
