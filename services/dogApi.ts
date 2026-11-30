const DOG_API = "https://dog.ceo/api";

export type BreedChoice = {
  label: string;
  path: string;
};

export type DogQuestion = {
  breed: BreedChoice;
  imageUrl: string;
  choices: BreedChoice[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatBreedName(breed: string) {
  return breed
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

export async function fetchBreeds(): Promise<BreedChoice[]> {
  const response = await fetch(`${DOG_API}/breeds/list/all`);
  if (!response.ok) {
    throw new Error("Could not load dog breeds. Please try again.");
  }

  const payload: unknown = await response.json();
  if (
    !isRecord(payload) ||
    payload.status !== "success" ||
    !isRecord(payload.message)
  ) {
    throw new Error("The dog breed list could not be read. Please try again.");
  }

  const breeds: BreedChoice[] = [];
  for (const [breed, subBreeds] of Object.entries(payload.message)) {
    if (
      !Array.isArray(subBreeds) ||
      !subBreeds.every((item) => typeof item === "string")
    ) {
      throw new Error("The dog breed list could not be read. Please try again.");
    }

    if (subBreeds.length === 0) {
      breeds.push({ label: formatBreedName(breed), path: breed });
    } else {
      for (const subBreed of subBreeds) {
        breeds.push({
          label: `${formatBreedName(subBreed)} ${formatBreedName(breed)}`,
          path: `${breed}/${subBreed}`,
        });
      }
    }
  }

  if (breeds.length < 4) {
    throw new Error("There are not enough dog breeds to start the quiz.");
  }
  return breeds;
}

export async function fetchDogQuestion(
  breeds: BreedChoice[],
): Promise<DogQuestion> {
  const breed = breeds[Math.floor(Math.random() * breeds.length)];
  const encodedPath = breed.path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const response = await fetch(`${DOG_API}/breed/${encodedPath}/images/random`);
  if (!response.ok) {
    throw new Error("Could not load a dog picture. Please try again.");
  }

  const payload: unknown = await response.json();
  if (
    !isRecord(payload) ||
    payload.status !== "success" ||
    typeof payload.message !== "string" ||
    !payload.message.startsWith("https://images.dog.ceo/")
  ) {
    throw new Error("The dog picture could not be loaded. Please try again.");
  }

  const distractors = shuffle(
    breeds.filter((item) => item.path !== breed.path),
  ).slice(0, 3);

  return {
    breed,
    imageUrl: payload.message,
    choices: shuffle([breed, ...distractors]),
  };
}