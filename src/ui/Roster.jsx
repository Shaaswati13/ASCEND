import { milestones } from "./milestones";
import React, { useState } from "react";
import { asset } from "./assets";
import credits from "./credits.json";

// Each row describes the exhibited portrait, not every appearance of its subject.
const features = [
  ["Uniform", "Dark hair", "Clean-shaven", "Peaked cap"],
  ["Blue flight suit", "Dark hair", "Short hair", "Mission insignia"],
  ["Jacket", "Dark hair", "Mustache", "Glasses"],
  ["Purple shirt", "White hair", "White beard", "Glasses"],
  ["High collar", "Silver hair", "Long hair", "Dark jacket"],
  ["Orange suit", "Dark hair", "Long hair", "US flag"],
  ["Saree", "Dark hair", "Glasses", "Group photograph"],
  ["Jacket", "Dark hair", "Tie", "Blue background"],
  ["Jacket", "Silver hair", "Tie", "Monochrome"],
  ["Saree", "Dark hair", "Gold trim", "Forehead mark"],
  ["Saree", "Silver hair", "Glasses", "White background"],
  ["Jacket", "Dark hair", "Glasses", "Monochrome"],
  ["Blue flight suit", "Dark hair", "Long hair", "Wavy hair"],
  ["White spacesuit", "Receding hairline", "Moon backdrop", "US flag"],
  ["Uniform", "Short hair", "Medals", "Gold trim"],
  ["Blue flight suit", "Curly hair", "Dark hair", "US flag"],
  ["Light top", "Short hair", "Wavy hair", "Monochrome"],
  ["White spacesuit", "Short hair", "Moon backdrop", "US flag"],
  ["White spacesuit", "Short hair", "Mustache", "Canadian flag"],
  ["Orange suit", "Short hair", "Dark hair", "Blue background"],
  ["Dark robe", "Receding hairline", "White beard", "White collar"],
  ["Dark robe", "Long hair", "Wavy hair", "Brown backdrop"],
  ["Dark robe", "Dark hair", "Dark beard", "Ruff collar"],
  ["Dark robe", "Receding hairline", "Mustache", "Ruff collar"],
  ["Red tunic", "Long hair", "Dark hair", "Brown backdrop"],
  ["Jacket", "Short hair", "Glasses", "Monochrome"],
  ["Dress", "Long hair", "Dark hair", "Monochrome"],
  ["Dark top", "Silver hair", "Glasses", "Short hair"],
  ["Jacket", "Short hair", "Glasses", "Patterned blouse"],
  ["Tan jacket", "Dark hair", "High collar", "Short hair"],
];
export const roster = features.map((tags, i) => {
  const name = credits[i].name,
    slug = name.toLowerCase().replaceAll(".", "").replaceAll(" ", "-");
  return {
    i,
    name,
    tags,
    milestone: milestones[i],
    photoUrl: asset("/scientists/" + slug + ".jpg"),
    historical: i >= 20 && i <= 24,
  };
});
const has = (re) => (p) => p.tags.some((t) => re.test(t));
export const questions = {
  Profile: {
    "Historical painting": (p) => p.historical,
    "Monochrome photograph": has(/Monochrome/),
    "Astronaut or cosmonaut": (p) => iCrew.has(p.i),
    "Indian space or science pioneer": (p) => p.i < 12,
  },
  Milestones: Object.fromEntries(
    milestones.map((fact, i) => [fact, (p) => p.i === i]),
  ),
  Hair: {
    "Dark hair": has(/Dark hair/),
    "Silver or white hair": has(/Silver hair|White hair/),
    "Long hair": has(/Long hair/),
    "Short hair": has(/Short hair/),
    "Wavy or curly hair": has(/Wavy|Curly/),
    "Receding hairline": has(/Receding/),
  },
  "Facial hair": {
    Mustache: has(/Mustache|beard/),
    Beard: has(/beard/),
    "White beard": has(/White beard/),
  },
  Glasses: { "Wearing glasses": has(/Glasses/) },
  Attire: {
    "Blue flight suit": has(/Blue flight/),
    "Orange suit": has(/Orange/),
    "White spacesuit": has(/spacesuit/),
    "Military uniform": has(/Uniform/),
    Saree: has(/Saree/),
    Jacket: has(/jacket/i),
    Tie: has(/^Tie$/),
    "High collar": has(/High collar/),
    "Ruff collar": has(/Ruff/),
    "Dark robe": has(/robe/),
    "Red tunic": has(/tunic/),
    Dress: has(/Dress/),
    "Light top": has(/Light top/),
  },
  Background: {
    "Moon backdrop": has(/Moon/),
    "US flag": has(/US flag/),
    "Blue background": has(/Blue background/),
    "Group photograph": has(/Group/),
    "White background": has(/White background/),
  },
};
const iCrew = new Set([0, 1, 5, 12, 13, 14, 15, 16, 17, 18, 19]);
export function Portrait({ scientist }) {
  const [failed, setFailed] = useState(false);
  const words = scientist.name.split(" ");
  return (
    <span className={"portrait portrait-" + scientist.i}>
      {failed ? (
        <span className="monogram" aria-label={scientist.name}>
          {words[0][0] + words.at(-1)[0]}
        </span>
      ) : (
        <img
          src={scientist.photoUrl}
          alt={scientist.name}
          className="w-full h-full object-cover object-top"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
