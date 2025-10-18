import { useQuery } from "@tanstack/react-query";
import { CiSearch } from "react-icons/ci";
import SearchInput from "../components/SearchInput";
import SelectFilter from "../components/SelectFilter";
import UserCard from "../components/UserCard";
import { getUsers } from "../api/getUsers";

import Pagination from "@mui/material/Pagination";

export default function UserSearchSection({
  role,
  roleFilterConfigs,
  filters,
  onFilterChange,
  activeTabFilters,
  handleActiveTabFiltersChange,
  page,
  onPageChange,
}) {
  const handleFilterChange = (name, newValue) => {
    onFilterChange({
      ...filters,
      [name]: newValue,
    });
  };

  const handlePageChange = (event, value) => {
    onPageChange(value);
  };

  const { data, isFetching } = useQuery({
    queryKey: ["userSearch", role, JSON.stringify(activeTabFilters), page],
    queryFn: () => {
      // Select-type filters have the shape: { label: String, value: String } | null
      // Make sure to take in only the value of select-type filters
      const transformedFilters = { ...activeTabFilters[role] };
      for (const filterConfig of roleFilterConfigs) {
        if (filterConfig.type === "select" && transformedFilters[filterConfig.name] !== null) {
          transformedFilters[filterConfig.name] = transformedFilters[filterConfig.name].value;
        }
      }

      return getUsers(role, transformedFilters, page);
    },
    enabled: !!activeTabFilters, // activeTabFilters is initially null until the first search
  });

  let users;
  switch (role) {
    case "students":
      users = data?.students;
      break;
    case "instructors":
      users = data?.instructors;
      break;
    case "academic-advisors":
      users = data?.academicAdvisors;
      break;
    default:
      users = data?.registrars;
  }
  const totalEntries = data?.totalEntries;
  const totalPages = data?.totalPages;

  const handleSearch = () => {
    onPageChange(1);
    handleActiveTabFiltersChange();
  };

  const roleDisplayLabel = role === "academic-advisors" ? "academic advisors" : role;

  return (
    <div>
      <p className="mb-0.5 text-[9px] text-[#4b4b4b]">FILTERS</p>
      <div className="mb-5 flex space-x-3">
        {roleFilterConfigs.map((filterConfig) =>
          filterConfig.type === "select" ? (
            <SelectFilter
              key={filterConfig.name}
              label={filterConfig.label}
              options={filterConfig.options}
              placeholder={filterConfig.placeholder}
              value={filters[filterConfig.name]}
              onChange={(value) => handleFilterChange(filterConfig.name, value)}
            />
          ) : (
            <SearchInput
              key={filterConfig.name}
              label={filterConfig.label}
              value={filters[filterConfig.name]}
              onChange={(value) => handleFilterChange(filterConfig.name, value)}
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
        {data && totalPages > 1 ? (
          <>
            Showing <span className="font-bold">{users.length}</span> of{" "}
            <span className="font-bold">{totalEntries}</span> {roleDisplayLabel}{" "}
            {`(Page ${page} of ${totalPages})`}
          </>
        ) : data && totalPages === 1 ? (
          <>
            Showing <span className="font-bold">{users.length}</span> {roleDisplayLabel}
          </>
        ) : (
          <>
            Showing <span className="font-bold">0</span> {roleDisplayLabel}
          </>
        )}
      </h2>

      {isFetching ? (
        <p>Loading...</p>
      ) : (
        <>
          <div>
            {users?.map((user) => (
              <UserCard key={user._id} user={user} role={role} />
            ))}
            {/* pagination */}
            {totalPages > 1 && (
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                className="mt-5 flex justify-center"
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}
