"use client";
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";
import { materialsData, defaultLimits, categoryNames } from "./warehouse-data";

const WarehousePageNew = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inventory, setInventory] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Form states
  const [newMaterial, setNewMaterial] = useState({
    category: "",
    name: "",
    width: "",
    length: "",
    quantity: "",
    unit: "رول",
    min: defaultLimits.min,
    max: defaultLimits.max,
  });

  // التحقق من تسجيل الدخول
  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated");
    const role = localStorage.getItem("userRole");

    if (!auth || role !== "warehouse") {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
      initializeInventory();
      loadPurchaseHistory();
    }
  }, [router]);

  // تحميل سجل المشتريات
  const loadPurchaseHistory = () => {
    const history = JSON.parse(localStorage.getItem("purchaseHistory") || "[]");
    setPurchaseHistory(history);
  };

  // تهيئة المخزون - كل خامة لوحدها
  const initializeInventory = () => {
    const storedInventory = localStorage.getItem("warehouseInventory");
    if (storedInventory) {
      const parsed = JSON.parse(storedInventory);
      // التأكد من وجود min/max لكل خامة
      Object.keys(parsed).forEach((category) => {
        parsed[category].items = parsed[category].items.map((item) => ({
          ...item,
          min: item.min || defaultLimits.min,
          max: item.max || defaultLimits.max,
        }));
      });
      setInventory(parsed);
      localStorage.setItem("warehouseInventory", JSON.stringify(parsed));
    } else {
      // تحويل الداتا الأولية - كل خامة منفصلة
      const initialInventory = {};
      Object.keys(materialsData).forEach((category) => {
        initialInventory[category] = {
          items: materialsData[category].map((item) => ({
            ...item,
            min: item.min || defaultLimits.min,
            max: item.max || defaultLimits.max,
          })),
        };
      });
      setInventory(initialInventory);
      localStorage.setItem(
        "warehouseInventory",
        JSON.stringify(initialInventory)
      );
    }
    checkLowStock();
  };

  // فحص المخزون المنخفض - لكل خامة لوحدها
  const checkLowStock = () => {
    const lowStockItems = [];
    const currentInv = JSON.parse(
      localStorage.getItem("warehouseInventory") || "{}"
    );

    Object.keys(currentInv).forEach((category) => {
      currentInv[category].items.forEach((item) => {
        const itemMin = item.min || defaultLimits.min;
        if (item.quantity <= itemMin) {
          lowStockItems.push({
            id: `${category}-${item.id}`,
            category: category,
            itemId: item.id,
            itemName: `${item.name} ${item.width > 0 ? item.width + "م" : ""} ${
              item.length > 0 ? "×" + item.length + "م" : ""
            }`.trim(),
            quantity: item.quantity,
            min: itemMin,
          });
        }
      });
    });

    if (lowStockItems.length > 0) {
      // إرسال إشعار للحسابات
      const accountingNotifications = JSON.parse(
        localStorage.getItem("accountingNotifications") || "[]"
      );
      lowStockItems.forEach((item) => {
        const existingNotification = accountingNotifications.find(
          (n) => n.id === item.id && !n.resolved
        );
        if (!existingNotification) {
          accountingNotifications.push({
            ...item,
            date: new Date().toISOString(),
            resolved: false,
          });
        }
      });
      localStorage.setItem(
        "accountingNotifications",
        JSON.stringify(accountingNotifications)
      );
    }
  };

  // إضافة خامة جديدة
  const handleAddMaterial = (e) => {
    e.preventDefault();

    if (!newMaterial.category || !newMaterial.name || !newMaterial.quantity) {
      alert("من فضلك املأ جميع الحقول المطلوبة");
      return;
    }

    const updatedInventory = { ...inventory };
    const category = newMaterial.category;

    if (!updatedInventory[category]) {
      updatedInventory[category] = { items: [] };
    }

    const newItem = {
      id: Date.now(),
      name: newMaterial.name,
      width: parseFloat(newMaterial.width) || 0,
      length: parseFloat(newMaterial.length) || 0,
      quantity: parseFloat(newMaterial.quantity),
      unit: newMaterial.unit,
      min: parseInt(newMaterial.min),
      max: parseInt(newMaterial.max),
    };

    updatedInventory[category].items.push(newItem);

    setInventory(updatedInventory);
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(updatedInventory)
    );

    // إعادة تعيين النموذج
    setNewMaterial({
      category: "",
      name: "",
      width: "",
      length: "",
      quantity: "",
      unit: "رول",
      min: defaultLimits.min,
      max: defaultLimits.max,
    });
    setShowAddForm(false);
    alert("تم إضافة الخامة بنجاح! ✅");
    checkLowStock();
  };

  // تحديث كمية
  const handleUpdateQuantity = (category, itemId, newQuantity) => {
    const updatedInventory = { ...inventory };
    const item = updatedInventory[category].items.find((i) => i.id === itemId);
    item.quantity = parseFloat(newQuantity);

    setInventory(updatedInventory);
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(updatedInventory)
    );
    checkLowStock();
  };

  // تحديث Min/Max
  const handleUpdateLimits = (category, itemId, type, value) => {
    const updatedInventory = { ...inventory };
    const item = updatedInventory[category].items.find((i) => i.id === itemId);
    item[type] = parseInt(value);

    setInventory(updatedInventory);
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(updatedInventory)
    );
    checkLowStock();
  };

  // حذف خامة
  const handleDeleteMaterial = (category, itemId) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخامة؟")) return;

    const updatedInventory = { ...inventory };
    updatedInventory[category].items = updatedInventory[category].items.filter(
      (i) => i.id !== itemId
    );

    setInventory(updatedInventory);
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(updatedInventory)
    );
    checkLowStock();
  };

  // تأكيد استلام المشتريات
  const confirmReceipt = (recordId) => {
    if (!confirm("هل تم استلام هذه المشتريات فعلاً؟")) return;

    const updatedHistory = purchaseHistory.map((record) =>
      record.id === recordId
        ? { ...record, received: true, receivedDate: new Date().toISOString() }
        : record
    );

    setPurchaseHistory(updatedHistory);
    localStorage.setItem("purchaseHistory", JSON.stringify(updatedHistory));
    alert("✅ تم تأكيد الاستلام بنجاح!");
  };

  // حذف سجل مشتريات
  const deletePurchaseRecord = (recordId) => {
    if (!confirm("هل أنت متأكد من حذف هذا السجل؟")) return;

    const updatedHistory = purchaseHistory.filter(
      (record) => record.id !== recordId
    );

    setPurchaseHistory(updatedHistory);
    localStorage.setItem("purchaseHistory", JSON.stringify(updatedHistory));
    alert("✅ تم حذف السجل بنجاح!");
  };

  // تسجيل الخروج
  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  // حساب عدد الخامات المنخفضة
  const getLowStockCount = () => {
    let count = 0;
    Object.keys(inventory).forEach((category) => {
      inventory[category].items.forEach((item) => {
        const itemMin = item.min || defaultLimits.min;
        if (item.quantity <= itemMin) count++;
      });
    });
    return count;
  };

  // حساب إجمالي كميات التصنيف
  const getCategoryTotal = (category) => {
    return (
      inventory[category]?.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      ) || 0
    );
  };

  if (!isAuthenticated) return <LoadingScreen>جاري التحميل...</LoadingScreen>;

  const lowStockCount = getLowStockCount();

  return (
    <Container>
      <Header>
        <HeaderTop>
          <Logo>🏭</Logo>
          <Title>المخزن - إدارة الخامات</Title>
          <HeaderButtons>
            <RefreshButton
              onClick={() => {
                loadPurchaseHistory();
                initializeInventory();
              }}
            >
              🔄 تحديث
            </RefreshButton>
            <HistoryButton onClick={() => setShowHistory(!showHistory)}>
              📋 سجل المشتريات ({purchaseHistory.length})
            </HistoryButton>
            <LogoutButton onClick={handleLogout}>تسجيل الخروج</LogoutButton>
          </HeaderButtons>
        </HeaderTop>

        {lowStockCount > 0 && (
          <AlertBanner>
            ⚠️ تحذير: يوجد {lowStockCount} خامة منخفضة في المخزون!
          </AlertBanner>
        )}
      </Header>

      <MainContent>
        {/* سجل المشتريات المنفذة */}
        {showHistory && (
          <HistorySection>
            <HistorySectionHeader>
              <HistoryTitle>📋 سجل المشتريات المنفذة</HistoryTitle>
              <CloseHistoryButton onClick={() => setShowHistory(false)}>
                ✕ إغلاق
              </CloseHistoryButton>
            </HistorySectionHeader>

            {purchaseHistory.length === 0 ? (
              <EmptyHistory>
                <EmptyHistoryIcon>📦</EmptyHistoryIcon>
                <EmptyHistoryText>
                  لا توجد مشتريات منفذة حتى الآن
                </EmptyHistoryText>
              </EmptyHistory>
            ) : (
              <HistoryGrid>
                {[...purchaseHistory].reverse().map((record) => (
                  <HistoryCard key={record.id} $received={record.received}>
                    <HistoryCardHeader>
                      <HistoryRecordNumber>
                        سجل رقم #{record.id}
                      </HistoryRecordNumber>
                      {record.received ? (
                        <ReceivedBadge>✅ تم الاستلام</ReceivedBadge>
                      ) : (
                        <PendingBadge>⏳ في الانتظار</PendingBadge>
                      )}
                    </HistoryCardHeader>

                    <HistoryDate>
                      📅 تاريخ الطلب:{" "}
                      {new Date(record.executedDate).toLocaleDateString(
                        "ar-EG"
                      )}
                    </HistoryDate>

                    {record.received && (
                      <HistoryDate>
                        ✅ تاريخ الاستلام:{" "}
                        {new Date(record.receivedDate).toLocaleDateString(
                          "ar-EG"
                        )}
                      </HistoryDate>
                    )}

                    <HistoryExecutor>
                      نُفذ بواسطة: <strong>{record.executedBy}</strong>
                    </HistoryExecutor>

                    <HistoryItemsList>
                      {record.items.map((item, index) => (
                        <HistoryItemRow key={index}>
                          <HistoryItemName>
                            {item.itemName || item.category}
                          </HistoryItemName>
                          <HistoryItemQuantity>
                            + {item.requestedQuantity} وحدة
                          </HistoryItemQuantity>
                        </HistoryItemRow>
                      ))}
                    </HistoryItemsList>

                    {!record.received && (
                      <HistoryButtonsRow>
                        <ConfirmReceiptButton
                          onClick={() => confirmReceipt(record.id)}
                        >
                          ✅ تأكيد الاستلام
                        </ConfirmReceiptButton>
                        <DeleteRecordButton
                          onClick={() => deletePurchaseRecord(record.id)}
                        >
                          🗑️ حذف
                        </DeleteRecordButton>
                      </HistoryButtonsRow>
                    )}
                  </HistoryCard>
                ))}
              </HistoryGrid>
            )}
          </HistorySection>
        )}

        {/* قسم الفلاتر والإضافة */}
        <ControlsSection>
          <FilterGroup>
            <Label>فلترة حسب التصنيف:</Label>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">جميع التصنيفات</option>
              {Object.keys(inventory).map((cat) => (
                <option key={cat} value={cat}>
                  {cat} (إجمالي: {getCategoryTotal(cat)})
                </option>
              ))}
            </Select>
          </FilterGroup>

          <AddButton onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? "إلغاء" : "+ إضافة خامة جديدة"}
          </AddButton>
        </ControlsSection>

        {/* نموذج إضافة خامة */}
        {showAddForm && (
          <AddFormSection>
            <FormTitle>إضافة خامة جديدة</FormTitle>
            <StyledForm onSubmit={handleAddMaterial}>
              <FormRow>
                <FormGroup>
                  <Label>التصنيف *</Label>
                  <Select
                    value={newMaterial.category}
                    onChange={(e) =>
                      setNewMaterial({
                        ...newMaterial,
                        category: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">اختر التصنيف</option>
                    {categoryNames.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="new">+ إضافة تصنيف جديد</option>
                  </Select>
                </FormGroup>

                <FormGroup>
                  <Label>اسم الخامة *</Label>
                  <Input
                    type="text"
                    value={newMaterial.name}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, name: e.target.value })
                    }
                    placeholder="مثال: فينيل أزرق"
                    required
                  />
                </FormGroup>
              </FormRow>

              <FormRow>
                <FormGroup>
                  <Label>العرض (متر)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newMaterial.width}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, width: e.target.value })
                    }
                    placeholder="127"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>الطول (متر)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newMaterial.length}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, length: e.target.value })
                    }
                    placeholder="50"
                  />
                </FormGroup>

                <FormGroup>
                  <Label>الكمية *</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={newMaterial.quantity}
                    onChange={(e) =>
                      setNewMaterial({
                        ...newMaterial,
                        quantity: e.target.value,
                      })
                    }
                    placeholder="10"
                    required
                  />
                </FormGroup>

                <FormGroup>
                  <Label>الوحدة</Label>
                  <Select
                    value={newMaterial.unit}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, unit: e.target.value })
                    }
                  >
                    <option value="رول">رول</option>
                    <option value="قطعة">قطعة</option>
                    <option value="باكت">باكت</option>
                    <option value="كرتون">كرتون</option>
                    <option value="متر">متر</option>
                  </Select>
                </FormGroup>
              </FormRow>

              <FormRow>
                <FormGroup>
                  <Label>الحد الأدنى (Min) *</Label>
                  <Input
                    type="number"
                    min="0"
                    value={newMaterial.min}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, min: e.target.value })
                    }
                    required
                  />
                </FormGroup>

                <FormGroup>
                  <Label>الحد الأقصى (Max) *</Label>
                  <Input
                    type="number"
                    min="0"
                    value={newMaterial.max}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, max: e.target.value })
                    }
                    required
                  />
                </FormGroup>
              </FormRow>

              <SubmitButton type="submit">إضافة إلى المخزن</SubmitButton>
            </StyledForm>
          </AddFormSection>
        )}

        {/* عرض المخزون */}
        <InventorySection>
          {Object.keys(inventory)
            .filter((cat) => !selectedCategory || cat === selectedCategory)
            .map((category) => {
              const cat = inventory[category];
              const categoryTotal = getCategoryTotal(category);

              return (
                <CategoryCard key={category}>
                  <CategoryHeader>
                    <CategoryTitle>{category}</CategoryTitle>
                    <CategoryStats>
                      <StatBadge $type="total">
                        إجمالي الكمية: {categoryTotal}
                      </StatBadge>
                      <StatBadge $type="count">
                        عدد الخامات: {cat.items.length}
                      </StatBadge>
                    </CategoryStats>
                  </CategoryHeader>

                  <ItemsGrid>
                    {cat.items.map((item) => {
                      const itemMin = item.min || defaultLimits.min;
                      const itemMax = item.max || defaultLimits.max;
                      const isLowStock = item.quantity <= itemMin;
                      return (
                        <ItemCard key={item.id} $lowStock={isLowStock}>
                          <ItemHeader>
                            <ItemName>{item.name}</ItemName>
                          </ItemHeader>

                          {isLowStock && (
                            <LowStockBadge>⚠️ منخفض</LowStockBadge>
                          )}

                          <ItemDetails>
                            {item.width > 0 && <span>عرض: {item.width}م</span>}
                            {item.length > 0 && (
                              <span>طول: {item.length}م</span>
                            )}
                          </ItemDetails>

                          <ItemQuantity>
                            <QuantityLabel>الكمية:</QuantityLabel>
                            <QuantityInput
                              type="number"
                              step="0.1"
                              value={item.quantity}
                              onChange={(e) =>
                                handleUpdateQuantity(
                                  category,
                                  item.id,
                                  e.target.value
                                )
                              }
                            />
                            <span>{item.unit || "رول"}</span>
                          </ItemQuantity>

                          <LimitsRow>
                            <LimitGroup>
                              <LimitLabel>Min:</LimitLabel>
                              <LimitInput
                                type="number"
                                min="0"
                                value={itemMin}
                                onChange={(e) =>
                                  handleUpdateLimits(
                                    category,
                                    item.id,
                                    "min",
                                    e.target.value
                                  )
                                }
                              />
                            </LimitGroup>
                            <LimitGroup>
                              <LimitLabel>Max:</LimitLabel>
                              <LimitInput
                                type="number"
                                min="0"
                                value={itemMax}
                                onChange={(e) =>
                                  handleUpdateLimits(
                                    category,
                                    item.id,
                                    "max",
                                    e.target.value
                                  )
                                }
                              />
                            </LimitGroup>
                          </LimitsRow>

                          <ProgressBar>
                            <ProgressFill
                              percentage={
                                itemMax > 0
                                  ? Math.min(
                                      (item.quantity / itemMax) * 100,
                                      100
                                    )
                                  : 0
                              }
                              $status={
                                item.quantity <= itemMin
                                  ? "danger"
                                  : item.quantity <= itemMax * 0.5
                                  ? "warning"
                                  : "success"
                              }
                            />
                          </ProgressBar>

                          <DeleteButton
                            onClick={() =>
                              handleDeleteMaterial(category, item.id)
                            }
                          >
                            🗑️
                          </DeleteButton>
                        </ItemCard>
                      );
                    })}
                  </ItemsGrid>
                </CategoryCard>
              );
            })}
        </InventorySection>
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
  flex-wrap: wrap;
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

const HeaderButtons = styled.div`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const RefreshButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, var(--info) 0%, #2563eb 100%);
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
  }
`;

const HistoryButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
  }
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

const AlertBanner = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: var(--danger-light);
  border: 2px solid var(--danger);
  border-radius: 12px;
  color: var(--danger);
  font-weight: 600;
  text-align: center;
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.7;
    }
  }
`;

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
`;

const ControlsSection = styled.div`
  display: flex;
  gap: 1.5rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  align-items: flex-end;
`;

const FilterGroup = styled.div`
  flex: 1;
  min-width: 250px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
`;

const Select = styled.select`
  padding: 0.875rem 1rem;
  background: var(--bg-card);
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

const AddButton = styled.button`
  padding: 0.875rem 2rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  color: var(--white);
  font-weight: 700;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(246, 126, 9, 0.3);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(246, 126, 9, 0.4);
  }
`;

const AddFormSection = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 2px solid var(--primary);
  animation: slideDown 0.4s ease;

  @keyframes slideDown {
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

const FormTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  color: var(--primary);
`;

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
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

  &::placeholder {
    color: var(--text-muted);
  }
`;

const SubmitButton = styled.button`
  padding: 1rem 2rem;
  background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
  color: var(--white);
  font-size: 1.125rem;
  font-weight: 700;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
  }
`;

const InventorySection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const CategoryCard = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  border: 2px solid var(--border);
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--primary);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }
`;

const CategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
  flex-wrap: wrap;
  gap: 1rem;
`;

const CategoryTitle = styled.h3`
  font-size: 1.5rem;
  color: var(--primary);
`;

const CategoryStats = styled.div`
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
`;

const StatBadge = styled.span`
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  background: ${(props) =>
    props.$type === "total"
      ? "rgba(59, 130, 246, 0.2)"
      : "rgba(16, 185, 129, 0.2)"};
  color: ${(props) =>
    props.$type === "total" ? "var(--info)" : "var(--success)"};
`;

const ItemsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
`;

const ItemCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  padding-top: 3.5rem; // سبنا مكان للـ badges فوق
  border-radius: 12px;
  border: 2px solid
    ${(props) => (props.$lowStock ? "var(--danger)" : "var(--border)")};
  transition: all 0.3s ease;
  position: relative;

  &:hover {
    border-color: ${(props) =>
      props.$lowStock ? "var(--danger)" : "var(--primary)"};
    transform: translateY(-2px);
  }
`;
const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  gap: 0.5rem;
`;

const ItemName = styled.div`
  font-weight: 700;
  color: var(--text-primary);
  font-size: 1.125rem;
  flex: 1;
`;

const LowStockBadge = styled.span`
  position: absolute;
  top: 1rem;
  left: 1rem; // شمال
  padding: 0.4rem 0.75rem;
  background: var(--danger-light);
  color: var(--danger);
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  border: 2px solid var(--danger);
`;

const ItemDetails = styled.div`
  display: flex;
  gap: 1rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const ItemQuantity = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;

  span {
    color: var(--text-secondary);
    font-size: 0.875rem;
  }
`;

const QuantityLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-secondary);
`;

const QuantityInput = styled.input`
  width: 100px;
  padding: 0.5rem;
  background: var(--medium-gray);
  border: 2px solid var(--border);
  border-radius: 6px;
  color: var(--primary);
  font-weight: 700;
  text-align: center;
  font-size: 1.125rem;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
  }
`;

const LimitsRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: var(--medium-gray);
  border-radius: 8px;
  width: 100%; // عشان ياخد عرض الـ box كله
  box-sizing: border-box; // عشان الـ padding ميزودش العرض
`;

const LimitGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
`;

const LimitLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-primary);
  min-width: 50px;
  flex-shrink: 0; // عشان الـ label ميصغرش
`;

const LimitInput = styled.input`
  flex: 1;
  padding: 0.75rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 8px;
  color: var(--primary);
  font-weight: 700;
  font-size: 1.125rem;
  text-align: center;
  transition: all 0.3s ease;
  min-width: 0; // عشان الـ input يصغر لو محتاج

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(246, 126, 9, 0.1);
    outline: none;
  }

  &:hover {
    border-color: var(--primary-light);
  }
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: var(--medium-gray);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1rem;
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

const DeleteButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem; // يمين
  padding: 0.5rem 0.75rem;
  background: var(--danger-light);
  border-radius: 6px;
  transition: all 0.3s ease;
  font-size: 1.25rem;
  line-height: 1;

  &:hover {
    background: var(--danger);
    transform: scale(1.1);
  }
`;

// History Styled Components
const HistorySection = styled.div`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 2px solid var(--success);
  animation: slideDown 0.4s ease;

  @keyframes slideDown {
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

const HistorySectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
`;

const HistoryTitle = styled.h2`
  font-size: 1.5rem;
  color: var(--success);
`;

const CloseHistoryButton = styled.button`
  padding: 0.5rem 1rem;
  background: var(--danger-light);
  color: var(--danger);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: var(--danger);
    color: var(--white);
  }
`;

const EmptyHistory = styled.div`
  text-align: center;
  padding: 3rem 2rem;
`;

const EmptyHistoryIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const EmptyHistoryText = styled.div`
  font-size: 1.125rem;
  color: var(--text-secondary);
`;

const HistoryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const HistoryCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  border: 2px solid
    ${(props) => (props.$received ? "var(--success)" : "var(--border)")};
  transition: all 0.3s ease;
  opacity: ${(props) => (props.$received ? 0.85 : 1)};

  &:hover {
    border-color: ${(props) =>
      props.$received ? "var(--success)" : "var(--primary)"};
    transform: translateY(-2px);
    box-shadow: 0 8px 16px rgba(16, 185, 129, 0.2);
    opacity: 1;
  }
`;

const HistoryCardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const ReceivedBadge = styled.span`
  padding: 0.5rem 1rem;
  background: rgba(16, 185, 129, 0.2);
  color: var(--success);
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 700;
`;

const PendingBadge = styled.span`
  padding: 0.5rem 1rem;
  background: rgba(251, 191, 36, 0.2);
  color: var(--warning);
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 700;
`;

const HistoryRecordNumber = styled.div`
  font-weight: 700;
  color: var(--success);
  font-size: 1.125rem;
`;

const HistoryDate = styled.div`
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const HistoryExecutor = styled.div`
  color: var(--text-secondary);
  margin-bottom: 1rem;
  font-size: 0.875rem;

  strong {
    color: var(--primary);
  }
`;

const HistoryItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const HistoryItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: var(--medium-gray);
  border-radius: 8px;
`;

const HistoryItemName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
`;

const HistoryItemQuantity = styled.div`
  color: var(--success);
  font-weight: 700;
  font-size: 1.125rem;
`;

const ConfirmReceiptButton = styled.button`
  padding: 1rem;
  background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
  color: var(--white);
  font-weight: 700;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
`;

const HistoryButtonsRow = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 0.75rem;
  margin-top: 1rem;
`;

const DeleteRecordButton = styled.button`
  padding: 1rem;
  background: linear-gradient(135deg, var(--danger) 0%, #dc2626 100%);
  color: var(--white);
  font-weight: 700;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4);
  }

  &:active {
    transform: translateY(0);
  }
`;

export default WarehousePageNew;
