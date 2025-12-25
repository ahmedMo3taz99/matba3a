"use client";
import React, { useState } from "react";
import styled from "styled-components";
import Image from "next/image";
import { useRouter } from "next/navigation";

const LoginPage = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    role: "warehouse", // warehouse, accounting, admin
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Temporary users (سيتم استبدالها بـ API لاحقاً)
  const users = {
    warehouse: { username: "مخزن", password: "warehouse123" },
    accounting: { username: "حسابات", password: "accounting123" },
    admin: { username: "admin", password: "admin123" },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // محاكاة تأخير API
    await new Promise((resolve) => setTimeout(resolve, 800));

    const user = users[formData.role];

    if (
      formData.username === user.username &&
      formData.password === user.password
    ) {
      // حفظ بيانات المستخدم في localStorage
      localStorage.setItem("userRole", formData.role);
      localStorage.setItem("isAuthenticated", "true");

      // التوجيه حسب الدور
      switch (formData.role) {
        case "warehouse":
          router.push("/warehouse");
          break;
        case "accounting":
          router.push("/accounting");
          break;
        case "admin":
          router.push("/dashboard");
          break;
        default:
          router.push("/");
      }
    } else {
      setError("اسم المستخدم أو كلمة المرور غير صحيحة");
      setLoading(false);
    }
  };

  return (
    <Container>
      <LoginCard>
        <LogoSection>
          <Logo>🏭</Logo>
          <Title>نظام إدارة المطبعة</Title>
          <Subtitle>مرحباً بك، من فضلك قم بتسجيل الدخول</Subtitle>
        </LogoSection>

        <StyledForm onSubmit={handleSubmit}>
          <FormGroup>
            <Label>اختر القسم</Label>
            <Select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              disabled={loading}
            >
              <option value="warehouse">المخزن</option>
              <option value="accounting">الحسابات</option>
              <option value="admin">المدير</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>اسم المستخدم</Label>
            <Input
              type="text"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              placeholder="أدخل اسم المستخدم"
              disabled={loading}
              autoComplete="username"
            />
          </FormGroup>

          <FormGroup>
            <Label>كلمة المرور</Label>
            <Input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="أدخل كلمة المرور"
              disabled={loading}
              autoComplete="current-password"
            />
          </FormGroup>

          {error && <ErrorMessage>{error}</ErrorMessage>}

          <LoginButton type="submit" disabled={loading}>
            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </LoginButton>
        </StyledForm>

        <HelpText>
          💡 <strong>للاختبار:</strong>
          <br />
          المخزن: مخزن / warehouse123
          <br />
          الحسابات: حسابات / accounting123
          <br />
          {/* المدير: admin / admin123 */}
        </HelpText>
      </LoginCard>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--bg-dark) 0%, var(--dark-gray) 100%);
  padding: 2rem;
`;

const LoginCard = styled.div`
  background: var(--bg-card);
  border-radius: 24px;
  padding: 3rem;
  max-width: 480px;
  width: 100%;
  border: 2px solid var(--border);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.6s ease;

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const LogoSection = styled.div`
  text-align: center;
  margin-bottom: 2.5rem;
`;

const Logo = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: bounce 2s ease-in-out infinite;

  @keyframes bounce {
    0%,
    100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-light) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: var(--text-secondary);
  font-size: 1rem;
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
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
  padding: 1rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 12px;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px rgba(246, 126, 9, 0.1);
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
  padding: 1rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 12px;
  color: var(--text-primary);
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px rgba(246, 126, 9, 0.1);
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

const ErrorMessage = styled.div`
  padding: 1rem;
  background: var(--danger-light);
  border: 2px solid var(--danger);
  border-radius: 8px;
  color: var(--danger);
  font-weight: 600;
  text-align: center;
  animation: shake 0.5s ease;

  @keyframes shake {
    0%,
    100% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(-10px);
    }
    75% {
      transform: translateX(10px);
    }
  }
`;

const LoginButton = styled.button`
  padding: 1.25rem 2rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  color: var(--white);
  font-size: 1.125rem;
  font-weight: 700;
  border-radius: 12px;
  margin-top: 1rem;
  box-shadow: 0 4px 12px rgba(246, 126, 9, 0.3);
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(246, 126, 9, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

const HelpText = styled.div`
  margin-top: 2rem;
  padding: 1rem;
  background: var(--bg-dark);
  border-radius: 8px;
  color: var(--text-secondary);
  font-size: 0.875rem;
  line-height: 1.8;
  border: 1px dashed var(--border);
`;

export default LoginPage;
