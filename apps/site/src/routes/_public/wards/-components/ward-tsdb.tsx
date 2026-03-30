import { useSearch, useNavigate } from "@tanstack/react-router";

export default function WardTsdb(){
  const rootSearch = useSearch({ from: "__root__" });
  const wardsSearch = useSearch({ from: "/_public/wards/list" });
  const navigate = useNavigate({ from: "/wards/" });

return (
 <div className='w-full h-full flex flex-col items-center justify-center'>
    <pre>{JSON.stringify(wardsSearch, null, 2)}</pre>
    <pre>{JSON.stringify(rootSearch, null, 2)}</pre>
  <p>This is the Ward Tsdb component</p>
  <p>It is used to display the Ward Tsdb</p>
  <p>It is used to display the Ward Tsdb</p>
 </div>
);
}
