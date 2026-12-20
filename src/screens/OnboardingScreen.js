import React, { useState } from "react";
import {
  categories,
  expenseFields,
  getMonthlyEstimate,
  formatMoney,
} from "../../shared/finance";
import { startDictation } from "../services/speech";
import { validAmount } from "../utils/validation";
import { View } from "react-native";
import { panel, between, blue, row, light, muted, fill } from "../theme";
import Nemo from "../components/Nemo";
import {
  AppText,
  Title,
  Button,
  TextField,
  IconButton,
  ChoiceGroup,
  Link,
} from "../components/controls";
import { FileUp, Mic } from "lucide-react-native";

const steps = [
  [
    "Let’s get to know you",
    {
      name: "Your name",
      age: "Age range",
      employment: "Employment status",
      occupation: "Occupation",
    },
  ],
  [
    "How do you get paid?",
    {
      income: "Monthly take-home pay",
      source: "Primary income source",
      frequency: "Pay frequency",
      extra: "Additional income sources",
      additional: "Extra monthly income",
    },
  ],
  [
    "What do you usually spend?",
    Object.fromEntries(
      expenseFields.map((fieldName) => [fieldName, fieldName]),
    ),
  ],
  [
    "Savings and commitments",
    {
      savings: "Current savings",
      debt: "Outstanding debt",
      payment: "Monthly debt payments",
      commitments: "Other commitments",
      regular: "Other monthly payments",
    },
  ],
  [
    "What matters to you?",
    { focus: "Financial goal", challenge: "Biggest money challenge" },
  ],
];
const options = {
  employment: ["Employed", "Self-employed", "Student", "Between jobs"],
  frequency: ["Monthly", "Fortnightly", "Weekly", "Variable"],
  focus: ["Build savings", "Spend less", "Pay off debt", "Plan a purchase"],
  challenge: [
    "Saving consistently",
    "Overspending",
    "Planning each paycheck",
    "Tracking bills",
  ],
};
const numeric = (fieldName) =>
  categories.includes(fieldName) ||
  ["income", "additional", "savings", "debt", "payment", "regular"].includes(
    fieldName,
  );
export function OnboardingScreen({
  workspace,
  saveWorkspace,
  setWorkspace,
  back,
  setError,
  scrollToTop,
  openImport,
}) {
  const stepIndex = workspace.step || 0,
    [key, setKey] = useState("");
  const profile = workspace.profile,
    [title, fields] = steps[stepIndex];
  function update(fieldName, v) {
    setWorkspace({ ...workspace, profile: { ...profile, [fieldName]: v } });
  }
  function speak(fieldName) {
    setKey(fieldName);
    startDictation(
      (t) => {
        if (t === null) return setKey("");
        update(fieldName, numeric(fieldName) ? t.replace(/[,₹ ]/g, "") : t);
      },
      () => {
        setKey("");
        setError(
          "Voice input requires microphone access and a supported browser or native build.",
        );
      },
    );
  }
  function move(nextStep) {
    if (
      nextStep > stepIndex &&
      (!profile.name?.trim() ||
        Object.keys(fields).some(
          (fieldName) =>
            numeric(fieldName) &&
            profile[fieldName] &&
            !validAmount(profile[fieldName]),
        ))
    )
      return setError(
        "Enter your name and check all amounts. Use numbers without commas.",
      );
    saveWorkspace(
      {
        ...workspace,
        step: nextStep === steps.length ? 0 : nextStep,
        ready: workspace.ready || nextStep === steps.length,
      },
      nextStep === steps.length ? back : scrollToTop,
    );
  }
  const { surplus } = getMonthlyEstimate(profile);
  return (
    <View style={panel}>
      <View style={between}>
        <Nemo size={82} happy={stepIndex === steps.length - 1} />
        <AppText tint={blue}>
          Step {stepIndex + 1} of {steps.length}
        </AppText>
      </View>
      <View style={row}>
        {steps.map((_, j) => (
          <View
            key={j}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 4,
              backgroundColor: j <= stepIndex ? blue : light,
            }}
          />
        ))}
      </View>
      <Title size={24}>{title}</Title>
      <AppText tint={muted}>
        {stepIndex === 2
          ? "Monthly estimates in ₹. These won’t create transactions."
          : "Type or tap a mic to dictate an answer. Only your name is required."}
      </AppText>
      {(stepIndex === 1 || stepIndex === 2) && (
        <Button soft Icon={FileUp} onPress={openImport}>
          Import bank statement
        </Button>
      )}
      {Object.entries(fields).map(([fieldName, label]) => (
        <View key={fieldName} style={{ gap: 8 }}>
          <View style={[row, { alignItems: "flex-end" }]}>
            <TextField
              label={label + (numeric(fieldName) ? " (₹)" : "")}
              style={fill}
              numeric={numeric(fieldName)}
              value={profile[fieldName]}
              onChange={(v) => update(fieldName, v)}
              placeholder={
                key === fieldName ? "Listening…" : numeric(fieldName) ? "0" : ""
              }
            />
            <IconButton
              label={"Dictate " + label}
              onPress={() => speak(fieldName)}
              Icon={Mic}
              color={key === fieldName ? blue : light}
              tint={key === fieldName ? "white" : blue}
            />
          </View>
          {options[fieldName] && (
            <ChoiceGroup
              items={options[fieldName]}
              value={profile[fieldName]}
              onChange={(v) => update(fieldName, v)}
            />
          )}
        </View>
      ))}
      {stepIndex === steps.length - 1 && (
        <AppText>Estimated monthly surplus · {formatMoney(surplus)}</AppText>
      )}
      <View style={between}>
        {stepIndex > 0 && <Link onPress={() => move(stepIndex - 1)}>Back</Link>}
        <Button style={fill} onPress={() => move(stepIndex + 1)}>
          {stepIndex === steps.length - 1
            ? "Finish setup"
            : "Save and continue"}
        </Button>
      </View>
    </View>
  );
}
