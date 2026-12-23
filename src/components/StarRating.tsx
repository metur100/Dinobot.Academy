import React from "react";
import { IconStar } from "./Icons";

interface Props {
  stars: number;
  max?: number;
  size?: number;
  label?: string;
}

const StarRating: React.FC<Props> = ({ stars, max = 3, size = 22, label }) => (
  <div className="star-rating" role="img" aria-label={label ?? `${stars} / ${max}`}>
    {Array.from({ length: max }, (_, i) => (
      <IconStar key={i} size={size} filled={i < stars} />
    ))}
  </div>
);

export default StarRating;
