import IField from "./IField";

interface ISection {
  id: number;
  title: string;
  order?: number;
  fields: IField[];
}

export default ISection;