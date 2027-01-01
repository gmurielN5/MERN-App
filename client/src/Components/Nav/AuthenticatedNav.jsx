import React, { useState, useContext } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AuthContext } from '../../Context/AuthContext';
import { removeToken } from '../../util';
import {
  Container,
  Navbar,
  NavbarToggler,
  Collapse,
  Nav,
  NavItem,
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from 'reactstrap';
import {
  House,
  FileText,
  PencilSquare,
  CaretDownFill,
} from 'react-bootstrap-icons';

import Avatar from '../User/Avatar/Avatar';
import Tooltip from '../Utils/Tooltip/Tooltip';

// An icon with a tooltip on the sidebar, plain text in the mobile menu
const SidebarLink = ({ to, label, icon: Icon, className }) => (
  <NavItem className={className}>
    <NavLink to={to} end className="sidebar-link" aria-label={label}>
      <span className="d-none d-sm-block">
        <Tooltip text={label}>
          <span className="sidebar-icon">
            <Icon size={24} />
          </span>
        </Tooltip>
      </span>
      <p className="d-sm-none">{label}</p>
    </NavLink>
  </NavItem>
);

const AuthenticatedNav = () => {
  const { store, setIsAuthenticated, dispatch } =
    useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => setIsOpen(!isOpen);

  const LoggoutHandler = (e) => {
    dispatch({
      type: 'USER_SUCCESS',
      payload: {
        user: '',
      },
    });
    removeToken('token');
    setIsAuthenticated(false);
  };

  return (
    <Navbar expand="sm" color="light" className="navBar">
      <Container className="sidebar-wrapper">
        <Container className="p-0 d-flex justify-content-between">
          <Link className="m-0" to="/dashboard">
            <img alt="logo" src="/logo.svg" className="logo" />
          </Link>

          <NavbarToggler onClick={toggle} className="me-2 border-0">
            <Avatar user={store.user} size="thumbnail" />
            <CaretDownFill size={16} color="black" />
          </NavbarToggler>
        </Container>
        <Collapse isOpen={isOpen} navbar>
          <Nav navbar vertical="sm" className="sidebar-nav pt-5">
            <SidebarLink
              to="/dashboard"
              label="Home"
              icon={House}
              className="d-none d-sm-block"
            />
            <SidebarLink
              to="/dashboard/stories"
              label="Your stories"
              icon={FileText}
            />
            <SidebarLink
              to="/dashboard/new"
              label="Write a story"
              icon={PencilSquare}
            />
            <NavItem className="d-sm-none">
              <Link to={`/dashboard/settings`}>
                <p className="d-sm-none">Setting</p>
              </Link>
            </NavItem>
            <NavItem onClick={LoggoutHandler} className="d-sm-none">
              <p className="d-sm-none">Sign Out</p>
            </NavItem>

            <UncontrolledDropdown
              direction="up"
              className="sidebar-account d-none d-sm-block"
            >
              <DropdownToggle className="toggle p-0">
                <Avatar user={store.user} size="thumbnail" />
              </DropdownToggle>
              <DropdownMenu className="border-0 py-2">
                <DropdownItem className="py-4">
                  <Link to={`/dashboard/settings`}>Settings</Link>
                </DropdownItem>
                <DropdownItem
                  onClick={LoggoutHandler}
                  className="py-4"
                >
                  Sign out
                </DropdownItem>
              </DropdownMenu>
            </UncontrolledDropdown>
          </Nav>
        </Collapse>
      </Container>
    </Navbar>
  );
};

export default AuthenticatedNav;
