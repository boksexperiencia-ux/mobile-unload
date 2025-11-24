import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';

interface AddPantryItemModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (item: PantryItemInput) => void;
  initialData?: Partial<PantryItemInput>;
}

export interface PantryItemInput {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expirationDate: Date;
  location: string;
}

const CATEGORIES = ['Produce', 'Dairy', 'Meat', 'Grains', 'Canned Goods', 'Frozen', 'Spices', 'Other'];
const UNITS = ['oz', 'lbs', 'g', 'kg', 'ml', 'L', 'cups', 'pcs', 'cans', 'bags', 'boxes'];
const LOCATIONS = ['Refrigerator', 'Freezer', 'Pantry Shelf 1', 'Pantry Shelf 2', 'Cabinet', 'Other'];

export const AddPantryItemModal: React.FC<AddPantryItemModalProps> = ({
  visible,
  onClose,
  onAdd,
  initialData,
}) => {
  const [name, setName] = useState(initialData?.name || '');
  const [category, setCategory] = useState(initialData?.category || CATEGORIES[0]);
  const [quantity, setQuantity] = useState(initialData?.quantity?.toString() || '1');
  const [unit, setUnit] = useState(initialData?.unit || UNITS[0]);
  const [expirationDate, setExpirationDate] = useState(initialData?.expirationDate || new Date());
  const [location, setLocation] = useState(initialData?.location || LOCATIONS[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showUnitPicker, setShowUnitPicker] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const handleAdd = () => {
    if (!name.trim()) {
      alert('Please enter an item name');
      return;
    }

    const quantityNum = parseFloat(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    onAdd({
      name: name.trim(),
      category,
      quantity: quantityNum,
      unit,
      expirationDate,
      location,
    });

    // Reset form
    setName('');
    setCategory(CATEGORIES[0]);
    setQuantity('1');
    setUnit(UNITS[0]);
    setExpirationDate(new Date());
    setLocation(LOCATIONS[0]);
    onClose();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Add Pantry Item</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Item Name */}
            <View style={styles.field}>
              <Text style={styles.label}>Item Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Rice, Milk, Tomatoes"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            {/* Category */}
            <View style={styles.field}>
              <Text style={styles.label}>Category</Text>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
              >
                <Text style={styles.pickerText}>{category}</Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
              </TouchableOpacity>
              {showCategoryPicker && (
                <View style={styles.pickerOptions}>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={styles.pickerOption}
                      onPress={() => {
                        setCategory(cat);
                        setShowCategoryPicker(false);
                      }}
                    >
                      <Text style={[styles.pickerOptionText, category === cat && styles.pickerOptionSelected]}>
                        {cat}
                      </Text>
                      {category === cat && <Ionicons name="checkmark" size={20} color="#2196F3" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Quantity & Unit */}
            <View style={styles.row}>
              <View style={[styles.field, styles.flex1]}>
                <Text style={styles.label}>Quantity *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1"
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={[styles.field, styles.flex1, styles.marginLeft]}>
                <Text style={styles.label}>Unit</Text>
                <TouchableOpacity
                  style={styles.picker}
                  onPress={() => setShowUnitPicker(!showUnitPicker)}
                >
                  <Text style={styles.pickerText}>{unit}</Text>
                  <Ionicons name="chevron-down" size={20} color="#666" />
                </TouchableOpacity>
                {showUnitPicker && (
                  <View style={styles.pickerOptions}>
                    <ScrollView style={styles.pickerScroll}>
                      {UNITS.map((u) => (
                        <TouchableOpacity
                          key={u}
                          style={styles.pickerOption}
                          onPress={() => {
                            setUnit(u);
                            setShowUnitPicker(false);
                          }}
                        >
                          <Text style={[styles.pickerOptionText, unit === u && styles.pickerOptionSelected]}>
                            {u}
                          </Text>
                          {unit === u && <Ionicons name="checkmark" size={20} color="#2196F3" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            </View>

            {/* Expiration Date */}
            <View style={styles.field}>
              <Text style={styles.label}>Expiration Date</Text>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.pickerText}>{formatDate(expirationDate)}</Text>
                <Ionicons name="calendar" size={20} color="#666" />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={expirationDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(Platform.OS === 'ios');
                    if (selectedDate) {
                      setExpirationDate(selectedDate);
                    }
                  }}
                  minimumDate={new Date()}
                />
              )}
            </View>

            {/* Location */}
            <View style={styles.field}>
              <Text style={styles.label}>Location</Text>
              <TouchableOpacity
                style={styles.picker}
                onPress={() => setShowLocationPicker(!showLocationPicker)}
              >
                <Text style={styles.pickerText}>{location}</Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
              </TouchableOpacity>
              {showLocationPicker && (
                <View style={styles.pickerOptions}>
                  {LOCATIONS.map((loc) => (
                    <TouchableOpacity
                      key={loc}
                      style={styles.pickerOption}
                      onPress={() => {
                        setLocation(loc);
                        setShowLocationPicker(false);
                      }}
                    >
                      <Text style={[styles.pickerOptionText, location === loc && styles.pickerOptionSelected]}>
                        {loc}
                      </Text>
                      {location === loc && <Ionicons name="checkmark" size={20} color="#2196F3" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
              <Text style={styles.addButtonText}>Add Item</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  pickerText: {
    fontSize: 16,
    color: '#333',
  },
  pickerOptions: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    maxHeight: 200,
  },
  pickerScroll: {
    maxHeight: 200,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pickerOptionText: {
    fontSize: 16,
    color: '#333',
  },
  pickerOptionSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
  },
  flex1: {
    flex: 1,
  },
  marginLeft: {
    marginLeft: 12,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  addButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
