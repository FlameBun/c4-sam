import { useQuery } from "@tanstack/react-query";
import { CiSearch } from "react-icons/ci";
import SearchInput from "../components/SearchInput";
import SelectFilter from "../components/SelectFilter";
import UserCard from "../components/UserCard";
import api from "../../../api/axios";

export default function UserSearchSection({
  role,
  roleFilters,
  queryKey,
  filters,
  onFilterChange,
}) {
  const handleFilterChange = (name, newValue) => {
    onFilterChange({
      ...filters,
      [name]: newValue,
    });
  };

  const { data, isLoading, refetch } = useQuery({
    queryKey: [queryKey, filters],
    queryFn: async () => {
      const params = new URLSearchParams(filters);
      const { data } = await api.get(`/api/search/users?${params.toString()}`);
      return data;
    },
    enabled: false,
  });

  const handleSearch = () => refetch();

  return (
    <div>
      <p className="mb-0.5 text-[9px] text-[#4b4b4b]">FILTERS</p>
      <div className="mb-5 flex space-x-3">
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
          className="ml-1 flex h-[35px] w-[35px] cursor-pointer items-center justify-center rounded-full border"
          onClick={handleSearch}
        >
          <CiSearch />
        </button>
      </div>

      <h2 className="mb-1 w-full text-[12px] font-light text-[#4b4b4b] italic">
        Showing <span className="font-bold">{data?.length || "0"}</span> {role}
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
