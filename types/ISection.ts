import IField from "./IField";

interface ISection {
  id: number;
  title: string;
  fields: IField[];
}

export default ISection;