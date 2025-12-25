"use client";
import React from "react";
import styled from "styled-components";

const InventoryDisplay = ({ inventory, materialTypes, show }) => {
  if (!show) return null;

  const getRemainingPercentage = (materialType) => {
    const inv = inventory[materialType];
    if (!inv.total) return 0;
    return ((inv.remaining / inv.total) * 100).toFixed(0);
  };

  return (
    <InventorySection>
      <SectionTitle>المخزون الحالي</SectionTitle>
      <InventoryGrid>
        {materialTypes.map((type) => (
          <InventoryCard key={type} $warning={inventory[type].remaining < 100}>
            <MaterialName>{type}</MaterialName>
            <InventoryStats>
              <StatRow>
                <StatLabel>الإجمالي:</StatLabel>
                <StatValue>{inventory[type].total} متر</StatValue>
              </StatRow>
              <StatRow>
                <StatLabel>المستخدم:</StatLabel>
                <StatValue>{inventory[type].used} متر</StatValue>
              </StatRow>
              <StatRow $highlight>
                <StatLabel>المتبقي:</StatLabel>
                <StatValue>{inventory[type].remaining} متر</StatValue>
              </StatRow>
            </InventoryStats>
            <ProgressBar>
              <ProgressFill percentage={getRemainingPercentage(type)} />
            </ProgressBar>
            <PercentageText>
              {getRemainingPercentage(type)}% متبقي
            </PercentageText>
          </InventoryCard>
        ))}
      </InventoryGrid>
    </InventorySection>
  );
};

// Styled Components
const InventorySection = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  border: 2px solid var(--border-light);
  animation: fadeIn 0.5s ease;

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

const SectionTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: var(--primary);
  text-align: center;
`;

const InventoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const InventoryCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  border: 2px solid
    ${(props) => (props.$warning ? "var(--danger)" : "var(--border-light)")};
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
  }
`;

const MaterialName = styled.div`
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 1rem;
  text-align: center;
`;

const InventoryStats = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const StatRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background: ${(props) =>
    props.$highlight ? "var(--medium-gray)" : "transparent"};
  border-radius: 6px;
`;

const StatLabel = styled.span`
  color: var(--text-secondary);
`;

const StatValue = styled.span`
  color: var(--text-primary);
  font-weight: 600;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 12px;
  background: var(--medium-gray);
  border-radius: 6px;
  overflow: hidden;
  margin: 1rem 0 0.5rem 0;
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${(props) => props.percentage}%;
  background: linear-gradient(
    90deg,
    ${(props) =>
        props.percentage < 20
          ? "var(--danger)"
          : props.percentage < 50
          ? "var(--warning)"
          : "var(--success)"}
      0%,
    ${(props) =>
        props.percentage < 20
          ? "var(--danger)"
          : props.percentage < 50
          ? "var(--warning)"
          : "var(--success)"}
      100%
  );
  transition: width 0.5s ease;
`;

const PercentageText = styled.div`
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 600;
`;

export default InventoryDisplay;
