import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col } from 'reactstrap';
import { AuthContext } from '../../../Context/AuthContext';
import { follow, unfollow } from '../../../Services/UserService';
import { User } from '../UserCard/User';
import { FollowButton } from '../Follow/FollowButton';

export const Profile = ({ author, setAuthor }) => {
  const { store, isAuthenticated, dispatch } =
    useContext(AuthContext);
  const { user } = store;
  const [isSaving, setSaving] = useState(false);
  let navigate = useNavigate();

  const isFollowing =
    Boolean(user) && author.followers.includes(user._id);

  const clickFollowButton = () => {
    let callApi = isFollowing ? unfollow : follow;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    } else {
      setSaving(true);
      callApi(user._id, author._id, dispatch).then((response) => {
        setSaving(false);
        // Lists of users have no setAuthor: they update through the store
        if (response && setAuthor) setAuthor(response.data.user);
      });
    }
  };

  return (
    <Container className="mt-4 p-0">
      <Row className="align-items-center">
        <Col md={8}>
          <User user={author} />
          <Container className="p-0">
            <Col>
              <p className="text-muted m-0">
                {author.followers.length} followers
              </p>
            </Col>
            <Col>
              {!author.about ? null : (
                <span className="text-muted">{author.about}</span>
              )}
            </Col>
          </Container>
        </Col>
        <Col md={4} className="text-end pt-3">
          {user && user._id === author._id ? null : (
            <FollowButton
              following={isFollowing}
              onClick={clickFollowButton}
              disabled={isSaving}
            />
          )}
        </Col>
      </Row>
    </Container>
  );
};
