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
  firstName: z.string().min(1, { message: "First name is required" }),
  lastName: z.string().min(1, { message: "Last name is required" }),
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
      firstName: customer?.first_name,
      lastName: customer?.last_name,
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
        firstName: data?.first_name,
        lastName: data?.last_name,
        email: data?.email,
      });
    });
  }, [getCustomerFromCache, form, props.customerId]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await editCustomer({
        id: props.customerId,
        key: cookies.kreative_id_key,
        firstName: data.firstName,
        lastName: data.lastName,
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
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <div>
                      <FormControl>
                        <Input placeholder="First name" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <div>
                      <FormControl>
                        <Input placeholder="Last name" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <p className="font-medium text-sm text-neutrals-8 pt-2">
              Optional fields
            </p>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <div>
                    <FormControl>
                      <Input placeholder="Email address" {...field} />
                    </FormControl>
                  </div>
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
