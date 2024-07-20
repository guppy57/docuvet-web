import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { accountStore } from "@/stores/account";
import { useAtom } from "jotai";
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getUser, updateUser } from "@/lib/users";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

export default function EmailSignatureManager() {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [account] = useAtom(accountStore);
  const [initialValue, setInitialValue] = useState("");
  const [signature, setSignature] = useState<null | string>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["user", account.ksn],
    queryFn: async () => {
      const user = await getUser({
        ksn: account.ksn,
        key: cookies.kreative_id_key,
      });

      return user;
    },
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      if (!signature) return;

      return await updateUser({
        key: cookies.kreative_id_key,
        ksn: account.ksn,
        data: {
          email_signature: signature,
        },
      });
    },
    onSuccess: () => {
      setInitialValue(data.veterinarian.email_signature);
      toast({
        title: "Default email signautre has been updated! 🎉",
        description: "Your new signature will be used in all future email generations.",
      });
      queryClient.invalidateQueries({
        queryKey: ["user", account.ksn]
      });
    },
  });

  useEffect(() => {
    if (isSuccess && data) {
      setInitialValue(data.veterinarian.email_signature);
      setSignature(data.veterinarian.email_signature);
    }
  }, [isSuccess, data]);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Default Email Signature</h2>
      <p className="text-md text-neutrals-10 mb-6">
        If our AI detects that content for a certain field or section is missing
        from the recording, it will automatically fill in the missing content
        with the default output you set here.{" "}
        <span className="font-bold tracking-tight text-brand-deepocean">
          For example, if you don&apos;t want our AI to fill in &quot;Not
          mentioned&quot; for a given field, but rather &quot;Withing normal
          limits&quot;, you can set that up here.
        </span>
      </p>
      {isLoading && <p>Loading...</p>}
      {isSuccess && signature && (
        <div>
          <AutosizeTextarea
            value={signature}
            placeholder="Email signature..."
            className="text-md p-4 rounded-xl"
            onChange={(e) => setSignature(e.target.value)}
          />
          <Button
            disabled={signature == initialValue}
            className="mt-4"
            type="button"
            onClick={() => mutateAsync()}
          >
            {isPending ? (
              <div className="flex justify-center items-center space-x-3">
                <motion.span
                  className="flex items-center w-5 h-5 border-2 border-white border-t-brand-forrest rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  role="status"
                />
                <span>Updating...</span>
              </div>
            ) : (
              "Update email signature"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
