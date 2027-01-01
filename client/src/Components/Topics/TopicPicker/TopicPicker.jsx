import React from 'react';
import { Button } from 'reactstrap';
import { getTopicList } from '../../../Services/TopicService';
import { useRequest } from '../../../Services/useRequest';

const MAX_TOPICS = 3; // same as in server/controllers/articleController.js

// Lets writers choose the topics of an article. `selected` is a list of ids.
const TopicPicker = ({ selected, onChange }) => {
  const { data: topics } = useRequest(getTopicList, 'all');
  if (!topics?.length) return null;

  const toggle = (id) =>
    onChange(
      selected.includes(id)
        ? selected.filter((other) => other !== id)
        : [...selected, id],
    );

  return (
    <div role="group" aria-label="Topics" className="pt-3">
      <p className="text-muted mb-0">Topics, up to {MAX_TOPICS}</p>
      {topics.map(({ _id, name }) => {
        const isSelected = selected.includes(_id);
        return (
          <Button
            key={_id}
            type="button"
            size="sm"
            color="dark"
            outline={!isSelected}
            className="mt-2 me-2"
            aria-pressed={isSelected}
            disabled={!isSelected && selected.length >= MAX_TOPICS}
            onClick={() => toggle(_id)}
          >
            {name}
          </Button>
        );
      })}
    </div>
  );
};

export default TopicPicker;
