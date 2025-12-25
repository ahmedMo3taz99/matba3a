"use client";
import React, { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import Image from "next/image";
import logo from "@/image/logo.png";
import Form1WarehouseReceiving from "./Form1WarehouseReceiving";
import Form2PrintingStart from "./Form2PrintingStart";
import Form3Accounting from "./Form3Accounting";
import InventoryDisplay from "./InventoryDisplay";

const WarehousePage = () => {
  // Constants
  const ROLL_SIZE = 50; // Each roll is 50 meters
  const materialTypes = ["بانر 320", "بانر 220"];

  // State for Form 1 - Warehouse Main
  const [form1Data, setForm1Data] = useState({
    receivedDate: "",
    materialType: "",
    quantity: "",
  });
  const [form1Submitted, setForm1Submitted] = useState(false);

  // State for Form 2 - Printing
  const [form2Data, setForm2Data] = useState({
    startDate: "",
    materialType: "",
    metersUsed: "",
    workType: "",
  });
  const [form2Submitted, setForm2Submitted] = useState(false);

  // State for Form 3 - Accounting
  const [form3Data, setForm3Data] = useState({
    pricePerMeter: "",
    total: "",
  });

  // Warehouse inventory tracking
  const [inventory, setInventory] = useState({
    "بانر 320": { total: 0, used: 0, remaining: 0 },
    "بانر 220": { total: 0, used: 0, remaining: 0 },
  });

  // Update inventory when form1 is submitted
  useEffect(() => {
    if (form1Submitted && form1Data.materialType && form1Data.quantity) {
      const totalMeters = parseInt(form1Data.quantity) * ROLL_SIZE;
      setInventory((prev) => ({
        ...prev,
        [form1Data.materialType]: {
          total: prev[form1Data.materialType].total + totalMeters,
          used: prev[form1Data.materialType].used,
          remaining:
            prev[form1Data.materialType].total +
            totalMeters -
            prev[form1Data.materialType].used,
        },
      }));
    }
  }, [form1Submitted, form1Data.materialType, form1Data.quantity, ROLL_SIZE]);

  // Update inventory when form2 is submitted
  useEffect(() => {
    if (form2Submitted && form2Data.materialType && form2Data.metersUsed) {
      const usedMeters = parseFloat(form2Data.metersUsed);
      setInventory((prev) => ({
        ...prev,
        [form2Data.materialType]: {
          ...prev[form2Data.materialType],
          used: prev[form2Data.materialType].used + usedMeters,
          remaining: prev[form2Data.materialType].remaining - usedMeters,
        },
      }));
    }
  }, [form2Submitted, form2Data.materialType, form2Data.metersUsed]);

  // Auto-calculate total in form3
  useEffect(() => {
    if (form2Data.metersUsed && form3Data.pricePerMeter) {
      const total =
        parseFloat(form2Data.metersUsed) * parseFloat(form3Data.pricePerMeter);
      setForm3Data((prev) => ({ ...prev, total: total.toFixed(2) }));
    }
  }, [form2Data.metersUsed, form3Data.pricePerMeter]);

  // Form 1 handlers
  const handleForm1Submit = useCallback(async (data) => {
    try {
      // API call for form 1
      // const response = await fetch('/api/warehouse/receive', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
      // const result = await response.json();

      setForm1Submitted(true);
    } catch (error) {
      console.error("Error submitting form 1:", error);
    }
  }, []);

  // Form 2 handlers
  const handleForm2Submit = useCallback(async (data) => {
    try {
      // API call for form 2
      // const response = await fetch('/api/printing/start', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data)
      // });
      // const result = await response.json();

      setForm2Submitted(true);
    } catch (error) {
      console.error("Error submitting form 2:", error);
    }
  }, []);

  // Form 3 handlers
  const handleForm3Submit = useCallback(async (finalData) => {
    try {
      // API call for form 3
      // const response = await fetch('/api/accounting/calculate', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(finalData)
      // });
      // const result = await response.json();

      alert("تم حفظ البيانات بنجاح! ✅");

      // Reset all forms
      setForm1Data({ receivedDate: "", materialType: "", quantity: "" });
      setForm2Data({
        startDate: "",
        materialType: "",
        metersUsed: "",
        workType: "",
      });
      setForm3Data({ pricePerMeter: "", total: "" });
      setForm1Submitted(false);
      setForm2Submitted(false);
    } catch (error) {
      console.error("Error submitting form 3:", error);
    }
  }, []);

  return (
    <Container>
      <Header>
        <LogoWrapper>
          <Image src={logo} alt="شعار المطبعة" width={80} height={80} />
        </LogoWrapper>
        <Title>نظام إدارة مخازن المطبعة</Title>
      </Header>

      <FormsWrapper>
        {/* Form 1 - Warehouse Receiving */}
        <Form1WarehouseReceiving
          formData={form1Data}
          setFormData={setForm1Data}
          onSubmit={handleForm1Submit}
          isSubmitted={form1Submitted}
          materialTypes={materialTypes}
          ROLL_SIZE={ROLL_SIZE}
        />

        {/* Inventory Display */}
        <InventoryDisplay
          inventory={inventory}
          materialTypes={materialTypes}
          show={form1Submitted}
        />

        {/* Form 2 - Printing Start */}
        <Form2PrintingStart
          formData={form2Data}
          setFormData={setForm2Data}
          onSubmit={handleForm2Submit}
          isSubmitted={form2Submitted}
          canAccess={form1Submitted}
          materialTypes={materialTypes}
          inventory={inventory}
        />

        {/* Form 3 - Accounting */}
        <Form3Accounting
          formData={form3Data}
          setFormData={setForm3Data}
          onSubmit={handleForm3Submit}
          canAccess={form2Submitted}
          form2Data={form2Data}
        />
      </FormsWrapper>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(135deg, var(--bg-dark) 0%, var(--dark-gray) 100%);
`;

const Header = styled.header`
  text-align: center;
  margin-bottom: 3rem;
  animation: fadeInDown 0.6s ease;

  @keyframes fadeInDown {
    from {
      opacity: 0;
      transform: translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const LogoWrapper = styled.div`
  margin-bottom: 1rem;
  filter: drop-shadow(0 4px 8px rgba(246, 126, 9, 0.3));

  img {
    height: auto;
  }
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-light) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const FormsWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

export default WarehousePage;
