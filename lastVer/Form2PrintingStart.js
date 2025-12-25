"use client";
import React from "react";
import styled from "styled-components";

const Form2PrintingStart = ({
  formData,
  setFormData,
  onSubmit,
  isSubmitted,
  canAccess,
  materialTypes,
  inventory,
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.startDate ||
      !formData.materialType ||
      !formData.metersUsed ||
      !formData.workType
    ) {
      alert("من فضلك املأ جميع الحقول");
      return;
    }

    const available = inventory[formData.materialType]?.remaining || 0;
    if (parseFloat(formData.metersUsed) > available) {
      alert("الكمية المطلوبة أكبر من المتاح في المخزن!");
      return;
    }

    onSubmit(formData);
  };

  return (
    <FormSection $active={canAccess} $disabled={!canAccess}>
      <FormHeader>
        <FormNumber>2</FormNumber>
        <FormTitle>بدء الطباعة</FormTitle>
        {isSubmitted && <CheckMark>✓</CheckMark>}
      </FormHeader>

      {!canAccess && (
        <LockedMessage>يجب إكمال استلام الخامات أولاً</LockedMessage>
      )}

      {canAccess && (
        <StyledForm onSubmit={handleSubmit}>
          <FormGroup>
            <Label>يوم البدء</Label>
            <Input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              disabled={isSubmitted}
            />
          </FormGroup>

          <FormGroup>
            <Label>نوع الخامة</Label>
            <Select
              value={formData.materialType}
              onChange={(e) =>
                setFormData({ ...formData, materialType: e.target.value })
              }
              disabled={isSubmitted}
            >
              <option value="">اختر نوع الخامة</option>
              {materialTypes.map((type) => (
                <option key={type} value={type}>
                  {type} - متبقي: {inventory[type].remaining} متر
                </option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>عدد الأمتار المستخدمة</Label>
            <Input
              type="number"
              step="0.1"
              min="0"
              value={formData.metersUsed}
              onChange={(e) =>
                setFormData({ ...formData, metersUsed: e.target.value })
              }
              disabled={isSubmitted}
            />
            {formData.materialType && formData.metersUsed && (
              <WarningBox
                $show={
                  parseFloat(formData.metersUsed) >
                  inventory[formData.materialType].remaining
                }
              >
                ⚠️ الكمية أكبر من المتاح! متوفر:{" "}
                {inventory[formData.materialType].remaining} متر
              </WarningBox>
            )}
          </FormGroup>

          <FormGroup>
            <Label>نوع العمل (تابع لمين)</Label>
            <Input
              type="text"
              value={formData.workType}
              onChange={(e) =>
                setFormData({ ...formData, workType: e.target.value })
              }
              disabled={isSubmitted}
              placeholder="اسم العميل أو المشروع"
            />
          </FormGroup>

          {!isSubmitted && (
            <SubmitButton type="submit">تأكيد بدء الطباعة</SubmitButton>
          )}
        </StyledForm>
      )}
    </FormSection>
  );
};

// Styled Components
const FormSection = styled.section`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  border: 2px solid
    ${(props) => (props.$active ? "var(--primary)" : "var(--border)")};
  opacity: ${(props) => (props.$disabled ? 0.5 : 1)};
  pointer-events: ${(props) => (props.$disabled ? "none" : "all")};
  transition: all 0.3s ease;
  animation: ${(props) => (props.$active ? "slideIn 0.5s ease" : "none")};
  position: relative;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  &:hover {
    border-color: ${(props) =>
      props.$active ? "var(--primary-light)" : "var(--border)"};
    box-shadow: ${(props) =>
      props.$active ? "0 8px 24px rgba(246, 126, 9, 0.2)" : "none"};
  }
`;

const FormHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
`;

const FormNumber = styled.div`
  width: 48px;
  height: 48px;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--white);
  box-shadow: 0 4px 12px rgba(246, 126, 9, 0.3);
`;

const FormTitle = styled.h2`
  font-size: 1.5rem;
  flex: 1;
`;

const CheckMark = styled.div`
  width: 32px;
  height: 32px;
  background: var(--success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-size: 1.2rem;
  animation: checkPop 0.4s ease;

  @keyframes checkPop {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.2);
    }
  }
`;

const StyledForm = styled.form`
  display: grid;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-secondary);
`;

const Input = styled.input`
  padding: 0.875rem 1rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(246, 126, 9, 0.1);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &::placeholder {
    color: var(--text-muted);
  }
`;

const Select = styled.select`
  padding: 0.875rem 1rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(246, 126, 9, 0.1);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  option {
    background: var(--bg-card);
    color: var(--text-primary);
  }
`;

const WarningBox = styled.div`
  padding: 0.75rem;
  background: var(--danger-light);
  border: 2px solid var(--danger);
  border-radius: 6px;
  color: var(--danger);
  font-weight: 600;
  display: ${(props) => (props.$show ? "block" : "none")};
  animation: shake 0.5s ease;

  @keyframes shake {
    0%,
    100% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(-5px);
    }
    75% {
      transform: translateX(5px);
    }
  }
`;

const SubmitButton = styled.button`
  padding: 1rem 2rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  color: var(--white);
  font-size: 1.125rem;
  font-weight: 700;
  border-radius: 8px;
  margin-top: 1rem;
  box-shadow: 0 4px 12px rgba(246, 126, 9, 0.3);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(246, 126, 9, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
`;

const LockedMessage = styled.div`
  padding: 2rem;
  text-align: center;
  background: var(--bg-dark);
  border-radius: 8px;
  color: var(--text-muted);
  font-size: 1.125rem;
  border: 2px dashed var(--border);
`;

export default Form2PrintingStart;
