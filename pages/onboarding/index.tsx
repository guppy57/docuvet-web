// Both the new clinic onboarding pathway and the new member pathway
// should be done in this one page.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, easeInOut } from "framer-motion";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/onboarding/Navbar";
import DotSteps from "@/components/onboarding/DotSteps";
import Container from "@/components/Container";

export default function Onboarding() {
  const [step, setStep] = useState(0);

  return (
    <Authenticate permissions={["DOCUVET_BASE"]}>
      <Navbar gradientStyle="3" />
      <Container className="w-full flex-items-center justify-center">
        <DotSteps steps={3} currentStep={step} />
      </Container>
      <Container className="flex items-center justify-center min-h-[70vh]">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key={0}
              className="w-[75%]"
              initial={{ x: 0, opacity: 0 }}
              animate={{
                x: 0,
                opacity: 1,
                transition: { duration: 0.35, delay: 0 },
              }}
              exit={{
                x: 0,
                opacity: 0,
                transition: { duration: 0.35, delay: 0.35 },
              }}
            >
              <motion.h1
                className="text-white text-6xl font-bold tracking-tight text-center mb-12"
                initial={{ y: 25, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.35, delay: 0.25 },
                }}
                exit={{
                  y: 25,
                  opacity: 0,
                  transition: { duration: 0.25 },
                }}
              >
                What&apos;s the name of your clinic?
              </motion.h1>
              <motion.div
                initial={{ y: 25, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.35, delay: 0.35 },
                }}
                exit={{
                  y: 25,
                  opacity: 0,
                  transition: { duration: 0.25, delay: 0.1 },
                }}
              >
                <Button className="w-full" onClick={() => setStep(1)}>
                  Next
                </Button>
              </motion.div>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div
              key={1}
              className="w-[75%]"
              initial={{ x: 0, opacity: 0 }}
              animate={{
                x: 0,
                opacity: 1,
                transition: { duration: 0.35, delay: 0 },
              }}
              exit={{
                x: 0,
                opacity: 0,
                transition: { duration: 0.35, delay: 0.35 },
              }}
            >
              <motion.h1
                className="text-white text-6xl font-bold tracking-tight text-center mb-12"
                initial={{ y: 25, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.35, delay: 0.25 },
                }}
                exit={{
                  y: 25,
                  opacity: 0,
                  transition: { duration: 0.25 },
                }}
              >
                Step One
              </motion.h1>
              <motion.div
                initial={{ y: 25, opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.35, delay: 0.35 },
                }}
                exit={{
                  y: 25,
                  opacity: 0,
                  transition: { duration: 0.25, delay: 0.1 },
                }}
              >
                <Button className="w-full" onClick={() => setStep(0)}>
                  Back
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </Authenticate>
  );
}
