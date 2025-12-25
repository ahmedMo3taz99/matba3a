"use client";
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";
import { defaultLimits } from "./warehouse-data";

const Dashboard = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("users"); // users, limits
  const [users, setUsers] = useState([]);
  const [inventory, setInventory] = useState({});
  const [showAddUserForm, setShowAddUserForm] = useState(false);

  // Form state for new user
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    role: "warehouse",
  });

  // التحقق من تسجيل الدخول
  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated");
    const role = localStorage.getItem("userRole");

    if (!auth || role !== "admin") {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
      loadUsers();
      loadInventory();
    }
  }, [router]);

  // تحميل المستخدمين
  const loadUsers = () => {
    const stored = localStorage.getItem("systemUsers");
    if (stored) {
      setUsers(JSON.parse(stored));
    } else {
      // المستخدمين الافتراضيين
      const defaultUsers = [
        {
          id: 1,
          username: "مخزن",
          password: "warehouse123",
          role: "warehouse",
          active: true,
        },
        {
          id: 2,
          username: "حسابات",
          password: "accounting123",
          role: "accounting",
          active: true,
        },
        {
          id: 3,
          username: "admin",
          password: "admin123",
          role: "admin",
          active: true,
        },
      ];
      setUsers(defaultUsers);
      localStorage.setItem("systemUsers", JSON.stringify(defaultUsers));
    }
  };

  // تحميل المخزون
  const loadInventory = () => {
    const stored = localStorage.getItem("warehouseInventory");
    if (stored) {
      setInventory(JSON.parse(stored));
    }
  };

  // إضافة مستخدم جديد
  const handleAddUser = (e) => {
    e.preventDefault();

    if (!newUser.username || !newUser.password) {
      alert("من فضلك املأ جميع الحقول");
      return;
    }

    // التحقق من عدم تكرار اسم المستخدم
    if (users.some((u) => u.username === newUser.username)) {
      alert("اسم المستخدم موجود بالفعل");
      return;
    }

    const user = {
      id: Date.now(),
      username: newUser.username,
      password: newUser.password,
      role: newUser.role,
      active: true,
    };

    const updatedUsers = [...users, user];
    setUsers(updatedUsers);
    localStorage.setItem("systemUsers", JSON.stringify(updatedUsers));

    setNewUser({ username: "", password: "", role: "warehouse" });
    setShowAddUserForm(false);
    alert("تم إضافة المستخدم بنجاح! ✅");
  };

  // حذف مستخدم
  const handleDeleteUser = (userId) => {
    const user = users.find((u) => u.id === userId);
    if (user.role === "admin") {
      alert("لا يمكن حذف حساب المدير!");
      return;
    }

    if (!confirm(`هل أنت متأكد من حذف المستخدم "${user.username}"?`)) return;

    const updatedUsers = users.filter((u) => u.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem("systemUsers", JSON.stringify(updatedUsers));
  };

  // تفعيل/تعطيل مستخدم
  const toggleUserStatus = (userId) => {
    const updatedUsers = users.map((u) =>
      u.id === userId ? { ...u, active: !u.active } : u
    );
    setUsers(updatedUsers);
    localStorage.setItem("systemUsers", JSON.stringify(updatedUsers));
  };

  // تحديث حدود المخزون
  const updateCategoryLimits = (category, type, value) => {
    const updatedInventory = { ...inventory };
    updatedInventory[category][type] = parseInt(value);

    setInventory(updatedInventory);
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(updatedInventory)
    );
  };

  // تسجيل الخروج
  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  // إعادة تعيين النظام
  const resetSystem = () => {
    if (
      !confirm(
        "⚠️ تحذير: هذا سيحذف جميع البيانات ويعيد النظام للإعدادات الافتراضية. هل أنت متأكد؟"
      )
    )
      return;

    if (!confirm("هل أنت متأكد 100%؟ لا يمكن التراجع عن هذا الإجراء!")) return;

    localStorage.clear();
    alert("تم إعادة تعيين النظام بنجاح");
    router.push("/login");
  };

  if (!isAuthenticated) return <LoadingScreen>جاري التحميل...</LoadingScreen>;

  return (
    <Container>
      <Header>
        <HeaderTop>
          <Logo>⚙️</Logo>
          <Title>لوحة التحكم</Title>
          <LogoutButton onClick={handleLogout}>تسجيل الخروج</LogoutButton>
        </HeaderTop>
      </Header>

      <MainContent>
        {/* Tabs */}
        <TabsContainer>
          <Tab
            $active={activeTab === "users"}
            onClick={() => setActiveTab("users")}
          >
            👥 إدارة المستخدمين
          </Tab>
          <Tab
            $active={activeTab === "limits"}
            onClick={() => setActiveTab("limits")}
          >
            📊 إدارة حدود المخزون
          </Tab>
          <Tab
            $active={activeTab === "system"}
            onClick={() => setActiveTab("system")}
          >
            🔧 إعدادات النظام
          </Tab>
        </TabsContainer>

        {/* إدارة المستخدمين */}
        {activeTab === "users" && (
          <Section>
            <SectionHeader>
              <SectionTitle>المستخدمين</SectionTitle>
              <AddButton onClick={() => setShowAddUserForm(!showAddUserForm)}>
                {showAddUserForm ? "إلغاء" : "+ إضافة مستخدم"}
              </AddButton>
            </SectionHeader>

            {showAddUserForm && (
              <AddUserForm onSubmit={handleAddUser}>
                <FormRow>
                  <FormGroup>
                    <Label>اسم المستخدم</Label>
                    <Input
                      type="text"
                      value={newUser.username}
                      onChange={(e) =>
                        setNewUser({ ...newUser, username: e.target.value })
                      }
                      placeholder="أدخل اسم المستخدم"
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label>كلمة المرور</Label>
                    <Input
                      type="text"
                      value={newUser.password}
                      onChange={(e) =>
                        setNewUser({ ...newUser, password: e.target.value })
                      }
                      placeholder="أدخل كلمة المرور"
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label>الدور</Label>
                    <Select
                      value={newUser.role}
                      onChange={(e) =>
                        setNewUser({ ...newUser, role: e.target.value })
                      }
                    >
                      <option value="warehouse">المخزن</option>
                      <option value="accounting">الحسابات</option>
                    </Select>
                  </FormGroup>
                </FormRow>

                <SubmitButton type="submit">إضافة المستخدم</SubmitButton>
              </AddUserForm>
            )}

            <UsersTable>
              <TableHeader>
                <TableCell>اسم المستخدم</TableCell>
                <TableCell>كلمة المرور</TableCell>
                <TableCell>الدور</TableCell>
                <TableCell>الحالة</TableCell>
                <TableCell>الإجراءات</TableCell>
              </TableHeader>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>
                    <PasswordCell>{user.password}</PasswordCell>
                  </TableCell>
                  <TableCell>
                    <RoleBadge $role={user.role}>
                      {user.role === "warehouse"
                        ? "المخزن"
                        : user.role === "accounting"
                        ? "الحسابات"
                        : "المدير"}
                    </RoleBadge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge $active={user.active}>
                      {user.active ? "نشط" : "معطل"}
                    </StatusBadge>
                  </TableCell>
                  <TableCell>
                    <ActionButtons>
                      {user.role !== "admin" && (
                        <>
                          <ActionButton
                            $type="toggle"
                            onClick={() => toggleUserStatus(user.id)}
                          >
                            {user.active ? "تعطيل" : "تفعيل"}
                          </ActionButton>
                          <ActionButton
                            $type="delete"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            حذف
                          </ActionButton>
                        </>
                      )}
                      {user.role === "admin" && <span>-</span>}
                    </ActionButtons>
                  </TableCell>
                </TableRow>
              ))}
            </UsersTable>
          </Section>
        )}

        {/* إدارة حدود المخزون */}
        {activeTab === "limits" && (
          <Section>
            <SectionHeader>
              <SectionTitle>حدود المخزون للأصناف</SectionTitle>
            </SectionHeader>

            {Object.keys(inventory).length === 0 ? (
              <EmptyState>
                <EmptyIcon>📦</EmptyIcon>
                <EmptyText>لا توجد أصناف في المخزون</EmptyText>
              </EmptyState>
            ) : (
              <LimitsGrid>
                {Object.keys(inventory).map((category) => {
                  const cat = inventory[category];
                  return (
                    <LimitCard key={category}>
                      <LimitCardHeader>
                        <CategoryName>{category}</CategoryName>
                        <TotalQuantity>
                          الإجمالي: {cat.totalQuantity}
                        </TotalQuantity>
                      </LimitCardHeader>

                      <LimitControls>
                        <LimitGroup>
                          <LimitLabel>الحد الأدنى:</LimitLabel>
                          <LimitInput
                            type="number"
                            min="0"
                            value={cat.min}
                            onChange={(e) =>
                              updateCategoryLimits(
                                category,
                                "min",
                                e.target.value
                              )
                            }
                          />
                        </LimitGroup>

                        <LimitGroup>
                          <LimitLabel>الحد الأقصى:</LimitLabel>
                          <LimitInput
                            type="number"
                            min="0"
                            value={cat.max}
                            onChange={(e) =>
                              updateCategoryLimits(
                                category,
                                "max",
                                e.target.value
                              )
                            }
                          />
                        </LimitGroup>
                      </LimitControls>

                      <ProgressBar>
                        <ProgressFill
                          percentage={Math.min(
                            (cat.totalQuantity / cat.max) * 100,
                            100
                          )}
                          $status={
                            cat.totalQuantity <= cat.min
                              ? "danger"
                              : cat.totalQuantity <= cat.max * 0.5
                              ? "warning"
                              : "success"
                          }
                        />
                      </ProgressBar>
                    </LimitCard>
                  );
                })}
              </LimitsGrid>
            )}
          </Section>
        )}

        {/* إعدادات النظام */}
        {activeTab === "system" && (
          <Section>
            <SectionHeader>
              <SectionTitle>إعدادات النظام</SectionTitle>
            </SectionHeader>

            <SystemSettings>
              <SettingCard>
                <SettingIcon>📊</SettingIcon>
                <SettingContent>
                  <SettingTitle>إحصائيات النظام</SettingTitle>
                  <SettingDetails>
                    <StatRow>
                      <span>عدد المستخدمين:</span>
                      <strong>{users.length}</strong>
                    </StatRow>
                    <StatRow>
                      <span>عدد الأصناف:</span>
                      <strong>{Object.keys(inventory).length}</strong>
                    </StatRow>
                    <StatRow>
                      <span>إجمالي الخامات:</span>
                      <strong>
                        {Object.values(inventory).reduce(
                          (sum, cat) =>
                            sum +
                            cat.items.reduce((s, item) => s + item.quantity, 0),
                          0
                        )}
                      </strong>
                    </StatRow>
                  </SettingDetails>
                </SettingContent>
              </SettingCard>

              <SettingCard $danger>
                <SettingIcon>⚠️</SettingIcon>
                <SettingContent>
                  <SettingTitle>منطقة الخطر</SettingTitle>
                  <SettingDetails>
                    هذا الإجراء سيحذف جميع البيانات ويعيد النظام للإعدادات
                    الافتراضية. لا يمكن التراجع عن هذا الإجراء.
                  </SettingDetails>
                  <ResetButton onClick={resetSystem}>
                    إعادة تعيين النظام
                  </ResetButton>
                </SettingContent>
              </SettingCard>
            </SystemSettings>
          </Section>
        )}
      </MainContent>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--bg-dark) 0%, var(--dark-gray) 100%);
  padding: 2rem;
`;

const LoadingScreen = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--text-secondary);
`;

const Header = styled.header`
  margin-bottom: 2rem;
`;

const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

const Logo = styled.div`
  font-size: 3rem;
`;

const Title = styled.h1`
  flex: 1;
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
`;

const LogoutButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: var(--danger);
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: #dc2626;
    transform: translateY(-2px);
  }
`;

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
`;

const TabsContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
`;

const Tab = styled.button`
  padding: 1rem 2rem;
  background: ${(props) =>
    props.$active ? "var(--primary)" : "var(--bg-card)"};
  color: ${(props) =>
    props.$active ? "var(--white)" : "var(--text-secondary)"};
  border-radius: 12px;
  font-weight: 600;
  border: 2px solid
    ${(props) => (props.$active ? "var(--primary)" : "var(--border)")};
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
`;

const Section = styled.section`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  border: 2px solid var(--border);
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
  flex-wrap: wrap;
  gap: 1rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: var(--primary);
`;

const AddButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(246, 126, 9, 0.4);
  }
`;

const AddUserForm = styled.form`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  border: 2px solid var(--primary);
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
`;

const Input = styled.input`
  padding: 0.75rem 1rem;
  background: var(--medium-gray);
  border: 2px solid var(--border);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(246, 126, 9, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.75rem 1rem;
  background: var(--medium-gray);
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

  option {
    background: var(--bg-card);
  }
`;

const SubmitButton = styled.button`
  padding: 0.875rem 2rem;
  background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
  color: var(--white);
  font-weight: 700;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
  }
`;

const UsersTable = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  overflow-x: auto;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1fr 1fr 1.5fr;
  gap: 1rem;
  padding: 1rem;
  background: var(--bg-dark);
  border-radius: 8px;
  font-weight: 700;
  color: var(--primary);
`;

const TableRow = styled.div`
  display: grid;
  grid-template-columns: 1.5fr 1.5fr 1fr 1fr 1.5fr;
  gap: 1rem;
  padding: 1rem;
  background: var(--medium-gray);
  border-radius: 8px;
  align-items: center;
  transition: all 0.3s ease;

  &:hover {
    background: var(--bg-dark);
    transform: translateX(-4px);
  }
`;

const TableCell = styled.div`
  color: var(--text-primary);
`;

const PasswordCell = styled.span`
  font-family: monospace;
  background: var(--bg-dark);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
`;

const RoleBadge = styled.span`
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${(props) =>
    props.$role === "warehouse"
      ? "rgba(59, 130, 246, 0.2)"
      : props.$role === "accounting"
      ? "rgba(16, 185, 129, 0.2)"
      : "rgba(246, 126, 9, 0.2)"};
  color: ${(props) =>
    props.$role === "warehouse"
      ? "var(--info)"
      : props.$role === "accounting"
      ? "var(--success)"
      : "var(--primary)"};
`;

const StatusBadge = styled.span`
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${(props) =>
    props.$active ? "rgba(16, 185, 129, 0.2)" : "rgba(239, 68, 68, 0.2)"};
  color: ${(props) => (props.$active ? "var(--success)" : "var(--danger)")};
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.3s ease;
  background: ${(props) =>
    props.$type === "delete"
      ? "var(--danger-light)"
      : "rgba(59, 130, 246, 0.2)"};
  color: ${(props) =>
    props.$type === "delete" ? "var(--danger)" : "var(--info)"};

  &:hover {
    background: ${(props) =>
      props.$type === "delete" ? "var(--danger)" : "var(--info)"};
    color: var(--white);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyText = styled.div`
  font-size: 1.25rem;
  color: var(--text-secondary);
`;

const LimitsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const LimitCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  border: 2px solid var(--border);
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
`;

const LimitCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const CategoryName = styled.div`
  font-weight: 700;
  color: var(--primary);
  font-size: 1.125rem;
`;

const TotalQuantity = styled.div`
  color: var(--text-secondary);
  font-size: 0.875rem;
`;

const LimitControls = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const LimitGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const LimitLabel = styled.label`
  font-size: 0.875rem;
  color: var(--text-secondary);
  font-weight: 600;
`;

const LimitInput = styled.input`
  padding: 0.5rem;
  background: var(--medium-gray);
  border: 2px solid var(--border);
  border-radius: 6px;
  color: var(--text-primary);
  font-weight: 600;
  text-align: center;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
  }
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: var(--medium-gray);
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${(props) => props.percentage}%;
  background: ${(props) =>
    props.$status === "danger"
      ? "var(--danger)"
      : props.$status === "warning"
      ? "var(--warning)"
      : "var(--success)"};
  transition: width 0.5s ease;
`;

const SystemSettings = styled.div`
  display: grid;
  gap: 2rem;
`;

const SettingCard = styled.div`
  background: var(--bg-dark);
  padding: 2rem;
  border-radius: 12px;
  border: 2px solid
    ${(props) => (props.$danger ? "var(--danger)" : "var(--border)")};
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
`;

const SettingIcon = styled.div`
  font-size: 3rem;
`;

const SettingContent = styled.div`
  flex: 1;
`;

const SettingTitle = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: var(--text-primary);
`;

const SettingDetails = styled.div`
  color: var(--text-secondary);
  line-height: 1.8;
`;

const StatRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--border);

  &:last-child {
    border-bottom: none;
  }

  strong {
    color: var(--primary);
  }
`;

const ResetButton = styled.button`
  padding: 1rem 2rem;
  background: var(--danger);
  color: var(--white);
  border-radius: 8px;
  font-weight: 700;
  margin-top: 1rem;
  transition: all 0.3s ease;

  &:hover {
    background: #dc2626;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
  }
`;

export default Dashboard;
