export type IeltsProtectedDownload = {
  contentType: "application/pdf";
  fileName: string;
  key: string;
};

const CAMBRIDGE_BOOK_MIN = 4;
const CAMBRIDGE_BOOK_MAX = 21;
const TAPESCRIPT_BOOK_MIN = 9;
const TAPESCRIPT_BOOK_MAX = 21;

function isIntegerInRange(value: number, minimum: number, maximum: number) {
  return Number.isInteger(value) && value >= minimum && value <= maximum;
}

function paddedBookNumber(bookNumber: number) {
  return String(bookNumber).padStart(2, "0");
}

export function getCambridgeBookDownload(bookNumber: number): IeltsProtectedDownload | null {
  if (!isIntegerInRange(bookNumber, CAMBRIDGE_BOOK_MIN, CAMBRIDGE_BOOK_MAX)) {
    return null;
  }

  const fileName = `Cambridge-IELTS-${paddedBookNumber(bookNumber)}.pdf`;
  return {
    contentType: "application/pdf",
    fileName,
    key: `protected-downloads/ielts/cambridge-books/${fileName}`,
  };
}

export function getTapescriptDownload(bookNumber: number): IeltsProtectedDownload | null {
  if (!isIntegerInRange(bookNumber, TAPESCRIPT_BOOK_MIN, TAPESCRIPT_BOOK_MAX)) {
    return null;
  }

  const fileName = `cambridge-${bookNumber}-tapescript.pdf`;
  return {
    contentType: "application/pdf",
    fileName,
    key: `protected-downloads/ielts/listening/tapescripts/${fileName}`,
  };
}

export function getCompleteTapescriptDownload(): IeltsProtectedDownload {
  const fileName = "cambridge-9-21-tapescripts.pdf";
  return {
    contentType: "application/pdf",
    fileName,
    key: `protected-downloads/ielts/listening/${fileName}`,
  };
}

export function getIeltsProtectedDownload(searchParams: URLSearchParams) {
  const kind = searchParams.get("kind");

  if (kind === "book") {
    return getCambridgeBookDownload(Number(searchParams.get("book")));
  }

  if (kind === "tapescript") {
    return getTapescriptDownload(Number(searchParams.get("book")));
  }

  if (kind === "tapescript-complete") {
    return getCompleteTapescriptDownload();
  }

  return null;
}
