import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CiSearch } from "react-icons/ci";
import SearchInput from "../components/SearchInput";
import SelectFilter from "../components/SelectFilter";
import UserCard from "../components/UserCard";
import api from "../../../api/axios";

export default function UserSearchSection({ role, roleFilters, queryKey }) {
  const [filters, setFilters] = useState(
    Object.fromEntries(roleFilters.map((filter) => [filter.name, ""])),
  );

  const handleFilterChange = (name, value) => {
    setFilters((filter) => ({ ...filter, [name]: value }));
  };

  const { data, isLoading, refetch } = useQuery({
    queryKey: [queryKey, filters],
    queryFn: async () => {
      const params = new URLSearchParams(filters);
      const { data } = await api.get(`/api/search/users?${params.toString()}`);
      return data;
    },
  });

  const handleSearch = () => refetch();

  return (
    <div>
      <p className="mb-1 text-[9px] text-[#4b4b4b]">FILTERS</p>
      <div className="mb-7 flex flex-wrap space-x-4">
        {roleFilters.map((filter) =>
          filter.type === "select" ? (
            <SelectFilter
              key={filter.name}
              label={filter.label}
              options={filter.options}
              placeholder={filter.placeholder}
              value={filters[filter.name]}
              onChange={(value) => handleFilterChange(filter.name, value)}
            />
          ) : (
            <SearchInput
              key={filter.name}
              label={filter.label}
              value={filters[filter.name]}
              onChange={(value) => handleFilterChange(filter.name, value)}
            />
          ),
        )}

        <button
          className="ml-4 flex h-[35px] w-[35px] cursor-pointer items-center justify-center rounded-full border"
          onClick={handleSearch}
        >
          <CiSearch />
        </button>
      </div>

      <h2 className="mb-1 w-full text-[12px] font-light text-[#4b4b4b] italic">
        Showing <span className="font-bold">{data?.length}</span> {role}s
      </h2>

      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <div>
          {data?.map((user) => (
            <UserCard key={user.id} user={user} role={role} />
          ))}
        </div>
      )}
    </div>
  );
}
