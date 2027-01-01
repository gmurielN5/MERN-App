import React, { useState, useContext } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import {
  Container,
  Row,
  Col,
  Button,
  Form,
  FormGroup,
  Input,
  Label,
} from 'reactstrap';
import { AuthContext } from '../Context/AuthContext';
import { Login } from '../Services/AuthService';
import { setToken } from '../util';
import { usePageTitle } from '../Components/Utils/usePageTitle';

const LoginForm = () => {
  usePageTitle('Sign in');
  const [user, setUser] = useState({ email: '', password: '' });
  const { isAuthenticated, setIsAuthenticated, dispatch } =
    useContext(AuthContext);

  let location = useLocation();

  // The page that asked to log in, with its search part
  let from = location.state?.from || '/dashboard';

  const onChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const onSubmit = (e) => {
    e.preventDefault();

    const login = async () => {
      const response = await Login(user, dispatch);
      // On failure, Login has already dispatched the error message
      if (!response?.data.isAuthenticated) return;

      await setToken('token', response.data.token);
      setIsAuthenticated(true);
    };
    login();
  };

  // After logging in, or when already logged in
  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <Container className="sc pt-5">
      <Row className="py-4">
        <h3 className="text-center">Welcome Back.</h3>
      </Row>
      <Container className="pt-4">
        <Form onSubmit={onSubmit} className="px-5">
          <FormGroup className="py-2">
            <Label for="email">Your email</Label>
            <Input
              type="email"
              name="email"
              id="email"
              autoComplete="email"
              required
              className="p-0"
              onChange={onChange}
              placeholder="Enter email"
            />
          </FormGroup>
          <FormGroup className="py-2">
            <Label for="password">Password</Label>
            <Input
              type="password"
              name="password"
              id="password"
              autoComplete="current-password"
              required
              className="p-0"
              onChange={onChange}
              placeholder="Enter password"
            />
          </FormGroup>
          <Row className="text-center pt-4">
            <Col>
              <Button color="dark" type="submit">
                Login
              </Button>
            </Col>
          </Row>
        </Form>
        <Row className="pt-4">
          <p className="text-center font-weight-bold">
            No account ?{' '}
            <Link to="/signup">
              <span className="fw-bold">Create One</span>
            </Link>
          </p>
        </Row>
      </Container>
    </Container>
  );
};

export default LoginForm;
