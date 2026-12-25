import Image from "next/image";
import { bodyUrl } from "./portraits";

/** Back to front. Positions are percentages of the stage; sizes are the pictures' own. */
const LINEUP = [
  { id: "samus", width: 1581, height: 2226, place: "left-[25%] bottom-[1%] w-[27%]" },
  { id: "sonic", width: 1378, height: 1706, place: "left-[57%] bottom-[3%] w-[29%]" },
  { id: "link", width: 1478, height: 1604, place: "left-0 bottom-0 w-[33%]" },
  { id: "mario", width: 1058, height: 1194, place: "left-[40%] bottom-0 w-[28%]" },
  { id: "pikachu", width: 986, height: 1226, place: "left-[25%] bottom-[-3%] w-[16%]" },
  { id: "kirby", width: 965, height: 1276, place: "left-[83%] bottom-0 w-[16%]" },
];

/** A lineup of fighters: above the title on phones, beside it on wider screens. */
export function SmashPoster() {
  return (
    <div aria-hidden className="absolute inset-0 bg-linear-to-b from-smash-deep to-smash">
      <div className="absolute inset-y-0 left-[64%] w-2 bg-ink/25 sm:w-4" />
      <div className="absolute inset-x-0 top-[46%] h-2 bg-ink/25 sm:h-4" />
      <div className="absolute inset-x-[4%] top-1.5 aspect-5/2 sm:top-auto sm:right-3 sm:bottom-2 sm:left-auto sm:w-[58%] lg:w-[56%]">
        {LINEUP.map(({ id, width, height, place }) => (
          <Image
            key={id}
            src={bodyUrl(id)}
            alt=""
            width={width}
            height={height}
            priority
            sizes="(min-width: 640px) 200px, 34vw"
            className={`absolute h-auto ${place}`}
          />
        ))}
      </div>
    </div>
  );
}
