import { View, Text,StyleSheet } from 'react-native'
import React, { useState } from 'react'
import DropDownPicker from 'react-native-dropdown-picker';
import { scale } from 'react-native-size-matters';

export default function AnomalyCorrectionDropdown({layoutStyle = {},item}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(item.getNewLabel());
  const [items, setItems] = useState([
    {label: 'AFIB', value: 'AFIB'},
    {label: 'PVC', value: 'PVC'},
    {label: 'NORMAL', value: 'Normal'},
  ]);
  DropDownPicker.setTheme("DARK");
  
  function getValue(value){
    
    item.setNewLabel(value())
    setValue(value())
  }
  return (
   <View style={[layoutStyle,{marginTop:'5%'}]}>
    <Text style={styles.textHeader}>Choose Valid Label</Text>
       <DropDownPicker
      open={open}
      value={value}
      items={items}
      setOpen={setOpen}
      setValue={getValue}
      setItems={setItems}
      listMode="SCROLLVIEW"
    
      />
   </View>
  );
}

const styles = StyleSheet.create({
  textHeader:{
    color:'white',
    fontSize:scale(18)
  }
})