import React from 'react';

const COLORS = ['#f24d2e', '#f9c846', '#22b8d4', '#8fd694', '#f4a6c0'];

// The same user always gets the same color
const colorFor = (username) => {
  const sum = [...username].reduce((n, char) => n + char.codePointAt(0), 0);
  return COLORS[sum % COLORS.length];
};

const Avatar = ({ user, size }) => {
  return (
    <>
      {!user.username ? null : (
        <>
          {user.avatar ? (
            <img
              src={user.avatar}
              alt="avatar"
              className={`rounded-circle ${
                size === 'thumbnail' ? 'avatarThumbnail' : 'avatar'
              }`}
            />
          ) : (
            <div
              className={`rounded-circle ${
                size === 'thumbnail' ? 'avatarThumbnail' : 'avatar'
              }`}
            >
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="50" fill={colorFor(user.username)} />
                <text
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  fill="#222222"
                  dy=".3em"
                  className="avatarTxt"
                >
                  {user.username.slice(0, 1).toUpperCase()}
                </text>
              </svg>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default Avatar;
