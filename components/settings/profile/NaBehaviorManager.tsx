import _ from "lodash";
import { useState, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAtom } from "jotai";
import { useCookies } from "react-cookie";
import { accountStore } from "@/stores/account";
import {
  getFieldPreferences,
  updateNaDefault,
} from "@/lib/user_field_preferences";
import { Skeleton } from "@/components/ui/skeleton";
import IFieldPreference from "@/types/IFieldPreference";
import { Input } from "@/components/ui/ghost-input";
import StatusIndicator from "@/components/docustreams/StatusIndicator";

function ManagerSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-1/2 mb-4" />
      <Skeleton className="h-4 w-1/3 mb-4" />
      <Skeleton className="h-4 w-1/4 mb-4" />
      <Skeleton className="h-4 w-1/2 mb-4" />
      <Skeleton className="h-4 w-1/3 mb-4" />
      <Skeleton className="h-4 w-1/4 mb-4" />
    </div>
  );
}

function NaInput(props: {
  id: number;
  value: string;
  title: string;
  ksn: number;
}) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [defaultValue, setDefaultValue] = useState(props.value || "");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();

  const handleAutoSave = async (newValue: string) => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      await updateNaDefault({
        key: cookies.kreative_id_key,
        fieldPreferenceId: props.id,
        newValue,
      });

      await queryClient.invalidateQueries({
        queryKey: ["fieldPreferences", props.ksn],
      });

      setStatus("success");

      setTimeout(() => {
        setStatus("idle");
      }, 1200);
    }, 750);
  };

  return (
    <div className="flex justify-between items-baseline py-1 gap-4">
      <div className="flex items-center gap-2">
        <p className="font-medium text-brand-forrest text-lg">{props.title}</p>
        <StatusIndicator status={status} />
      </div>
      <div className="flex-grow">
        <Input
          placeholder="Default output"
          className="text-md text-neutrals-10"
          type="text"
          value={defaultValue}
          onChange={(e) => {
            setDefaultValue(e.target.value);
            setStatus("loading");
            handleAutoSave(e.target.value);
          }}
        />
      </div>
    </div>
  );
}

export default function NaBehaviorManager() {
  const [account] = useAtom(accountStore);
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isPending } = useQuery({
    queryKey: ["fieldPreferences", account.ksn],
    queryFn: async () => {
      const data = await getFieldPreferences({
        key: cookies.kreative_id_key,
      });

      // sort the field preferences alphabetically by field title
      data.field_preferences = _.sortBy(data.field_preferences, "field_title");

      return data.field_preferences;
    },
  });

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight pb-2">
        Customize your default outputs for Objective fields
      </h2>
      <p className="text-md text-neutrals-10 mb-6">
        If our AI detects that content for a certain Objective field is missing
        from the recording, it will automatically fill in the missing content
        with the default output you set here.{" "}
        <span className="font-bold tracking-tight text-brand-deepocean">
          For example, if you don&apos;t want our AI to fill in &quot;Not
          mentioned&quot; for a given field, but rather &quot;Withing normal
          limits&quot;, you can set that up here.
        </span>
      </p>
      <div>
        {isPending ? (
          <ManagerSkeleton />
        ) : (
          <div>
            {data ? (
              <div className="divide-y-2">
                {data.map((preference: IFieldPreference, index: number) => (
                  <NaInput
                    key={index}
                    id={preference.id}
                    value={preference.na_default}
                    title={preference.field_title}
                    ksn={account.ksn}
                  />
                ))}
              </div>
            ) : (
              <div>
                <p className="text-neutrals-10">
                  There was an error loading your field preferences. Please try
                  again later.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
