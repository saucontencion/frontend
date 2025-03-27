"use client";
import { useSession } from "next-auth/react";
import { useState } from "react";

const Dashboard = () => {
  const { data: session, status } = useSession();
  const [datares, setdatares] = useState<{ id: number; name: string }[]>();
  if (status === "loading") {
    return <p>Loading...</p>;
  }

  console.log(session);
  if (!session){
    return JSON.stringify({msg:"no hay session bro en el dashboard"})
  }
  const getCats = async () => {
    const res = await fetch(`api/nestjs/cats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        
      },
      body: JSON.stringify({
        email: session.user.email,
        role: 'zoo',
      }),
    });
    const data = await res.json();
    setdatares(data)
    console.log('esa es la data');
    console.log(data);
  };
  return (
    <div>
      <h1>Dashboard</h1>
      <button
        onClick={getCats}
        className="btn btn-primary"
      >
        Get Cats
      </button>
      <pre>
        <code>{JSON.stringify(datares, null, 2)}</code>
      </pre>
      <pre>
        <code>{JSON.stringify(session, null, 2)}</code>
      </pre>
    </div>
  );
};
export default Dashboard;