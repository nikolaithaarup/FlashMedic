import {StatusBar} from 'expo-status-bar';
import React,{useState} from 'react';
import {StyleSheet,Text,View} from 'react-native';
import {ColorTokens,Spacing,Typography} from '../../../constants/theme';
import {Chip,MenuGroup,PrimaryButton,Screen,SectionHeader,SetupDialog,ToolPageHeader} from '../../ui/primitives';
import {drugTopicGroups,shortTopicNames} from './drugCalcMenu';
import type {DrugCalcTopic} from './drugCalcContent';
type Props={headingFont:number;subtitleFont:number;buttonFont:number;onBackHome:()=>void;onStartPractice:(topicIds:string[])=>void;onOpenTheory?:()=>void};
export default function DrugCalcHomeScreen({onBackHome,onStartPractice,onOpenTheory}:Props){
 const [expanded,setExpanded]=useState(false);
 const [selected,setSelected]=useState<DrugCalcTopic[]>([]);
 const toggle=(id:DrugCalcTopic)=>setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 return <Screen backgroundVariant="quiet" contentContainerStyle={styles.content} testID="drug-calc-home-screen">
 <StatusBar style="light"/>
 <ToolPageHeader compact backLabel="Tilbage til forsiden" onBack={onBackHome} title="Lægemiddelregning"/>
 <PrimaryButton label="Start blandet træning" onPress={()=>onStartPractice([])}/>
 <SectionHeader compact label="TRÆN EFTER EMNE"/>
 <MenuGroup items={drugTopicGroups.map(group=>({id:group.id,title:group.title,description:group.description,onPress:()=>onStartPractice(group.topics),testID:"drug-topic-"+group.id}))}/>
 <MenuGroup items={[{id:"custom",title:"Vælg selv emner",onPress:()=>setExpanded(true)}]}/>
 <SetupDialog visible={expanded} title="Vælg selv emner" onClose={()=>setExpanded(false)} testID="drug-setup-dialog" footer={<PrimaryButton disabled={!selected.length} label={'Start valgte emner'+(selected.length?' ('+selected.length+')':'')} onPress={()=>{setExpanded(false);onStartPractice(selected);}}/>}>
 <View style={styles.picker}>{drugTopicGroups.map(group=><View key={group.id} style={styles.pickGroup}><Text style={styles.groupLabel}>{group.title}</Text><View style={styles.chips}>{group.topics.map(topic=><Chip key={topic} label={shortTopicNames[topic]} selected={selected.includes(topic)} onPress={()=>toggle(topic)}/>)}</View></View>)}
 </View>
 </SetupDialog>
 {onOpenTheory&&<><SectionHeader compact label="TEORI"/><MenuGroup items={[{id:"theory",title:"Formler og eksempler",onPress:onOpenTheory}]}/></>}
 </Screen>;
}
const styles=StyleSheet.create({content:{paddingBottom:Spacing.xl,gap:Spacing.sm},heading:{color:ColorTokens.accent.focus,fontSize:Typography.sizes.label,fontWeight:'700',marginTop:Spacing.xs},groups:{flexDirection:'row',flexWrap:'wrap',gap:Spacing.sm},group:{flexBasis:280,flexGrow:1,minWidth:0,width:'auto'},picker:{gap:Spacing.sm},pickGroup:{gap:Spacing.xs},groupLabel:{color:ColorTokens.text.secondary,fontSize:Typography.sizes.label,fontWeight:'600'},chips:{flexDirection:'row',flexWrap:'wrap',gap:Spacing.xs}});
