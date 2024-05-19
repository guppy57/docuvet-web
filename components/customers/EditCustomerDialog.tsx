import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog2";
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
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { editCustomer } from "@/lib/customers";
import { motion } from "framer-motion";
import ICustomer from "@/types/ICustomer";

interface EditCustomerDialogProps {
  children: React.ReactNode;
  customerId: number;
  parentCallback?: (customer: ICustomer) => void;
}

const FormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().optional(),
});

export default function EditCustomerDialog(props: EditCustomerDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [customer, setCustomer] = useState<ICustomer | null>(null);
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: customer?.name,
      email: customer?.email,
    },
  });

  const getCustomerFromCache = useCallback(async () => {
    const data: any = await queryClient.getQueryData(["customers"]);

    // return the object that has the same patient_id in the data array
    return data.customers.find(
      (customer: ICustomer) => customer.id === props.customerId
    );
  }, [props, queryClient]);

  useEffect(() => {
    getCustomerFromCache().then((data: ICustomer) => {
      setCustomer(data);
      form.reset({
        name: data?.name,
        email: data?.email,
      });
    });
  }, [getCustomerFromCache, form, props.customerId]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await editCustomer({
        id: props.customerId,
        key: cookies.kreative_id_key,
        name: data.name,
        email: data.email || "",
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] }).then(() => {
        if (props.parentCallback) props.parentCallback(data.customer);
        toast({
          title: "Customer has been successfully changed! 🎉",
          description: "Everyone at your clinic will see the changes.",
        });
        setOpen(false);
        setTimeout(() => {
          form.reset();
        }, 300);
      });
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent
        className=""
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit this customer</DialogTitle>
          <p className="text-neutrals-8 text-sm">
            Note, this will update the customer for all users across your
            clinic.
          </p>
          <DialogClose />
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-brand-forrest">
                      Customer Name
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="E.g. Richard Branson" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-brand-forrest">
                    Email address (optional)
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Email address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button
            type="submit"
            className="w-full"
            onClick={form.handleSubmit(onSubmit)}
            animated
            fullWidth
          >
            {form.formState.isSubmitting ? (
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
                <span>Editing...</span>
              </div>
            ) : (
              "Edit customer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
