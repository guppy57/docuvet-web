import _ from "lodash";
import { cn } from "@/lib/utils";
import { useState } from "react";
import IPatientSignalment from "@/types/IPatientSignalment";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent } from "@/components/ui/dialog2";
import {
  Stethoscope,
  HandWaving,
  Dog,
  Horse,
  Cat,
  Asterisk,
  CalendarBlank,
  PaintBrush,
  GenderFemale,
  GenderMale,
  Tag,
  Copy,
  PencilSimpleLine,
} from "@phosphor-icons/react/dist/ssr";
import { updateDocuStream } from "@/lib/docustreams";
import { useCookies } from "react-cookie";
import { useQueryClient } from "@tanstack/react-query";

interface PatientSignalmentProps {
  docustreamId: number;
  className?: string;
  patient: IPatientSignalment;
  patientIcon: number;
}

export default function PatientSignalment(props: PatientSignalmentProps) {
  const { toast } = useToast();
  const [cookies] = useCookies(["kreative_id_key"]);
  const [open, setOpen] = useState(false);
  const [original, setOriginal] = useState<IPatientSignalment | undefined>(
    props.patient
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hasMouse, setHasMouse] = useState(false);
  const [patient, setPatient] = useState<IPatientSignalment | undefined>(
    props.patient
  );

  const queryClient = useQueryClient();
  const labelStyle = "font-regular text-sm sm:text-xs tracking-tight";
  const valueStyle = "text-seafoam-700 text-lg sm:text-md";

  const speciesIcon = (species: string) => {
    switch (species) {
      case "Canine":
        return <Dog size="15" weight="bold" className="mr-1" />;
      case "Feline":
        return <Cat size="15" weight="bold" className="mr-1" />;
      case "Equine":
        return <Horse size="15" weight="bold" className="mr-1" />;
      default:
        return <Asterisk size="15" weight="bold" className="mr-1" />;
    }
  };

  const sexIcon = (sex: string) => {
    if (sex.toLowerCase().includes("female")) {
      return <GenderFemale size="15" weight="bold" className="mr-1" />;
    } else if (sex.toLowerCase().includes("male")) {
      return <GenderMale size="15" weight="bold" className="mr-1" />;
    } else {
      return <Asterisk size="15" weight="bold" className="mr-1" />;
    }
  };

  const handleCopy = () => {
    let text = "";

    text += `Name: ${patient?.name}\n`;
    text += `Species: ${patient?.species}\n`;
    text += `Breed: ${patient?.breed}\n`;
    text += `Sex: ${patient?.sex}\n`;
    text += `Age: ${patient?.age}\n`;
    text += `Color: ${patient?.color}\n`;

    navigator.clipboard.writeText(text);

    toast({
      title: "Copied to clipboard",
      description: "Patient signalment copied to clipboard",
    });
  };

  const handleEdit = async () => {
    setIsLoading(true);

    updateDocuStream({
      id: props.docustreamId,
      key: cookies.kreative_id_key,
      data: {
        patient_name: patient?.name,
        patient_species: patient?.species,
        patient_breed: patient?.breed,
        patient_sex: patient?.sex,
        patient_age: patient?.age,
        patient_color: patient?.color,
      },
    });

    await queryClient.invalidateQueries({
      queryKey: ["docustream", props.docustreamId],
    });

    setOriginal(patient);
    setOpen(false);
    setIsLoading(false);

    toast({
      title: "Patient Signalment Updated",
      description: "Patient signalment has been updated successfully",
    });
  };

  if (!patient) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(state) => {
        if (!state) setPatient(original);
        setOpen(state);
      }}
    >
      <div
        className={cn(
          "rounded-xl bg-white/70 border border-neutrals-4 w-full px-5 py-3",
          props.className
        )}
        onMouseEnter={() => setHasMouse(true)}
        onMouseLeave={() => setHasMouse(false)}
      >
        <div className="flex items-center justify-between pb-2">
          <div className="flex justify-start items-center text-brand-deepocean">
            <Stethoscope size={15} weight="bold" className="mr-1.5" />
            <p className="text-sm font-medium">Patient Signalment</p>
          </div>
          <div className="flex items-center justify-end space-x-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={handleCopy}
              className={`${
                hasMouse ? "opacity-100" : "opacity-0"
              } transition-opacity ease-in-out delay-0 duration-300 opacity-100 sm:opacity-0`}
            >
              <Copy size={15} weight="bold" className="text-neutrals-8" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className={`${
                hasMouse ? "opacity-100" : "opacity-0"
              } transition-opacity ease-in-out delay-0 duration-300 opacity-100 sm:opacity-0`}
              onClick={() => {
                setOriginal(patient);
                setOpen(true);
              }}
            >
              <PencilSimpleLine
                size={15}
                weight="bold"
                className="text-neutrals-8"
              />
            </Button>
          </div>
        </div>
        <div className="font-medium tracking-tight text-md grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-6 gap-2 pl-1 pr-8">
          <div>
            <p className={labelStyle}>Name</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              <HandWaving size="15" weight="bold" className="mr-1" />
              {patient.name}
            </p>
          </div>
          <div>
            <p className={labelStyle}>Species</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              {speciesIcon(patient.species)}
              {patient.species}
            </p>
          </div>
          <div>
            <p className={labelStyle}>Breed</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              <Tag size="15" weight="bold" className="mr-1" />
              {patient.breed}
            </p>
          </div>
          <div>
            <p className={labelStyle}>Sex</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              {sexIcon(patient.sex)}
              {patient.sex}
            </p>
          </div>
          <div>
            <p className={labelStyle}>Age</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              <CalendarBlank size="15" weight="bold" className="mr-1" />
              {patient.age}
            </p>
          </div>
          <div>
            <p className={labelStyle}>Color</p>
            <p className={cn(valueStyle, "flex items-center justify-start")}>
              <PaintBrush size="15" weight="bold" className="mr-1" />
              {patient.color}
            </p>
          </div>
        </div>
      </div>
      <DialogContent
        className="max-w-2xl"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
        }}
      >
        <h3 className="text-xl font-bold text-neutrals-10">
          Edit Patient Signalment
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 gap-y-4">
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              <HandWaving size="15" weight="bold" className="mr-1" />
              <p className="text-sm font-medium">Name</p>
            </div>
            <Input
              value={patient.name}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  name: e.target.value,
                });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              {speciesIcon(patient.species)}
              <p className="text-sm font-medium">Species</p>
            </div>
            <Input
              value={patient.species}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  species: e.target.value,
                });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              <Tag size="15" weight="bold" className="mr-1" />
              <p className="text-sm font-medium">Breed</p>
            </div>
            <Input
              value={patient.breed}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  breed: e.target.value,
                });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              {sexIcon(patient.sex)}
              <p className="text-sm font-medium">Sex</p>
            </div>
            <Input
              value={patient.sex}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  sex: e.target.value,
                });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              <CalendarBlank size="15" weight="bold" className="mr-1" />
              <p className="text-sm font-medium">Age</p>
            </div>
            <Input
              value={patient.age}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  age: e.target.value,
                });
              }}
            />
          </div>
          <div>
            <div className="flex items-center justify-start mb-1 text-seafoam-900">
              <PaintBrush size="15" weight="bold" className="mr-1" />
              <p className="text-sm font-medium">Color</p>
            </div>
            <Input
              value={patient.color}
              onChange={(e) => {
                setPatient({
                  ...patient,
                  color: e.target.value,
                });
              }}
            />
          </div>
        </div>
        <Button
          onClick={handleEdit}
          disabled={_.isEqual(patient, original)}
          className="w-full mt-4"
        >
          {isLoading ? (
            <div className="flex items-center justify-center">
              <Spinner className="text-white mr-2" size={"small"} />
              Saving...
            </div>
          ) : (
            "Save changes"
          )}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
