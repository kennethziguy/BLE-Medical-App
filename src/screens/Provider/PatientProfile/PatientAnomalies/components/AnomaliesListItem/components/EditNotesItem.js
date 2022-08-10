import { View, Text,TextInput,StyleSheet,KeyboardAvoidingView } from 'react-native'
import React,{useContext,useState} from 'react'
import { scale } from 'react-native-size-matters';
import {material} from 'react-native-typography'
import { EditNotesContext } from '../AnomalyItemContext';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {Avatar,} from 'react-native-elements'

const MAX_CHARACTERS = 500;
const PROVIDER_NOTES = "ProviderOnlyNotes";
const PATIENT_NOTES_TO_PROVIDER = "PatientNotesToProvider";
const PROVIDER_NOTES_TO_PATIENT= "ProviderNotesToPatient"

export default  function EditNotesItem ({text,AnomalyItemData,management}){
 

    const [charactersLength,setCharactersLength] = useState(AnomalyItemData.getProviderNotes().length)

    const value = useContext(EditNotesContext)
    const {addNoteContextObject} = value;
    const {needsEdit,setEditNotesItem} = addNoteContextObject

    function getDefaultValue(isEditted){
        let result;
        if(isEditted === PROVIDER_NOTES)result = `${AnomalyItemData.getProviderNotes()}`;
        else if(isEditted === PATIENT_NOTES_TO_PROVIDER)result = `${AnomalyItemData.getPatientNotesForProvider()}`;
        else if(isEditted === PROVIDER_NOTES_TO_PATIENT)result = `${AnomalyItemData.getProviderNotesForPatient()}`;

       return result
    }

    function updateAnomalyObject(newText,isEditted){
        if(isEditted === PROVIDER_NOTES)AnomalyItemData.setProviderNotesForProvider(newText);
        else if(isEditted === PATIENT_NOTES_TO_PROVIDER)AnomalyItemData.setPatientNotesForProvider(newText);
        else if(isEditted === PROVIDER_NOTES_TO_PATIENT)AnomalyItemData.setProviderNotesForPatient(newText);;
    }
   

    return(
        <KeyboardAvoidingView style={{flex:1}}>
                <Header  isEditted={needsEdit}/>

                <TextInput
                    style={styles.TextEditStyle}
                    onChangeText={(text)=>{
                        updateAnomalyObject(text,needsEdit)                        
                        setCharactersLength(text.length)
                    }}
                    accessibilityRole='text'
                    scrollEnabled={true}
                    keyboardType="default"
                    multiline={true}
                    placeholderTextColor='white'
                    defaultValue={`${getDefaultValue(needsEdit)}`}
                    allowFontScaling={true}
                    maxLength={MAX_CHARACTERS}
                    autoFocus={true}
                    returnKeyType='done'
                    onSubmitEditing={()=>setEditNotesItem(null)}
                    />
                <Text style={[styles.NotesLength,material.captionWhite]}>{charactersLength}/{MAX_CHARACTERS}</Text>

    </KeyboardAvoidingView>
      
    )
  }
  function Header({isEditted}){
    const value = useContext(EditNotesContext)
    const {addNoteContextObject} = value;
    const {needsEdit,setEditNotesItem} = addNoteContextObject
    function displayNotesType(isEditted){
        let result;
        if(isEditted === PROVIDER_NOTES)result = `Note to self`;
        else if(isEditted === PATIENT_NOTES_TO_PROVIDER)result = `Patient notes to provider`;
        else if(isEditted === PROVIDER_NOTES_TO_PATIENT)result = `Provider notes to patient`;

       return result
    }

    return(
        <View style={{ flexDirection:'row',width:'100%',alignItems:'flex-end'}}>
        <TouchableOpacity onPress={()=>setEditNotesItem(null)}>
      <Avatar 
            source={require("../../../../../../../assets/icons/close.png")}
            containerStyle={{}}

            size='small'
            avatarStyle={{
              resizeMode:'contain',
              tintColor:'grey',
              width:'60%',
              marginLeft:scale(10)
            }}
        
          
          />    
      </TouchableOpacity>
      <Text style={{flex:1,color:'white',textAlign:'center',fontWeight:'bold',
                  fontSize:scale(18),
                  textDecorationColor:'grey',
                  paddingBottom:scale(5),
                  fontWeight:'900',
                  marginRight:scale(40)
                }} >{displayNotesType(isEditted)}</Text>
        
    
    </View>
       
    )
  }
  const styles = StyleSheet.create({
    NotesLength:{
        color:'white',
        textAlign:'right',
        paddingRight:'5%',
        paddingTop:'1%',
      },
      clikeableNotes:{
        color:'#58A6FF',
        fontSize:scale(16)
      },
      TextEditStyle:{
        width:'90%',
        alignSelf:'center',
        backgroundColor:'grey',
        color:'white',
        fontSize:scale(15),
        padding:scale(3),
        textAlignVertical:'top',
        minHeight:'30%',
      },
  })