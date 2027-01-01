import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Form, InputGroup, InputGroupText, Input } from 'reactstrap';
import { Search } from 'react-bootstrap-icons';

export const SearchBar = ({ className }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(currentQuery);
  const [lastQuery, setLastQuery] = useState(currentQuery);

  // Keep the input in sync when going back or forward between searches
  if (currentQuery !== lastQuery) {
    setLastQuery(currentQuery);
    setQuery(currentQuery);
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <Form onSubmit={handleSubmit} role="search" className={className}>
      <InputGroup className="searchbar">
        <InputGroupText>
          <Search />
        </InputGroupText>
        <Input
          name="search"
          placeholder="Search"
          aria-label="Search articles"
          type="search"
          className="search"
          maxLength={100}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
    </Form>
  );
};
