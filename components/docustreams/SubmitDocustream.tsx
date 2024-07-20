import _ from "lodash";
import { useState } from "react";
import { getTotalAudioDuration } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { updateDocuStream } from "@/lib/docustreams";
import { uploadAudioForDocustream } from "@/lib/audio";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { Spinner } from "@/components/ui/spinner";

interface SubmitDocustreamProps {
  docustream: any;
  files: File[];
  fallbackDuration?: number;
  onSuccess: (newDocustream: any) => void;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
});

export default function SubmitDocustream({
  docustream,
  files,
  fallbackDuration,
  onSuccess,
}: SubmitDocustreamProps) {
  const queryClient = useQueryClient();
  const [cookies] = useCookies(["kreative_id_key"]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: docustream?.title,
    },
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (data: any) => {
      let totalDuration = await getTotalAudioDuration(files);

      if ((!totalDuration || totalDuration === Infinity) && fallbackDuration) {
        totalDuration = fallbackDuration;
      }

      const response = await updateDocuStream({
        key: cookies.kreative_id_key,
        id: docustream.id,
        data: {
          title: data.title,
          length: totalDuration,
        },
      });

      await uploadAudioForDocustream({
        key: cookies.kreative_id_key,
        docustreamId: docustream.id,
        files,
      });

      return response.docustream;
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["docustreams"] });
      onSuccess(data);
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  return (
    <div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-4"
        >
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-brand-forrest">
                  Feel free to edit the Title
                </FormLabel>
                <FormControl>
                  <Input placeholder="Title" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
      <Button
        fullWidth
        animatedSize="grow"
        className="w-full mt-5"
        type="submit"
        disabled={isPending}
        onClick={form.handleSubmit(onSubmit)}
      >
        {isPending ? (
          <div className="flex items-center justify-center">
            <Spinner size="small" className="text-white" />
            <span className="ml-2">Uploading and submitting...</span>
          </div>
        ) : (
          `Submit Docustream with ${files.length} files`
        )}
      </Button>
    </div>
  );
}
