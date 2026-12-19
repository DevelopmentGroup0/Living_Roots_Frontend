import { useMutation, useQueryClient } from '@tanstack/react-query'
import { herbService, UpdateTreatmentPayload } from '@/services/herbs-service'
import { QUERY_KEYS } from '@/constants/query-keys'
import type { CreateHerbFormValues } from '@/schemas/herbs.schema'
import type { AddSymptomFormValues } from '@/schemas/symptom.schema'
import { toast } from 'sonner'

export function useHerbMutations() {
  const queryClient = useQueryClient()

  // Función reutilizable — todas las mutations invalidan el mismo cache
  const invalidateHerbs = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.herbs.all })

  const create = useMutation({
    mutationFn: (data: CreateHerbFormValues) => herbService.create(data),
    onSuccess: invalidateHerbs,
    // onSuccess corre después de que la promesa resuelve con éxito.
    // invalidateHerbs marca el cache como stale, lo que dispara un
    // refetch automático en cualquier componente que tenga useHerbs activo.
  })

  const update = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Partial<CreateHerbFormValues>
    }) => herbService.update(id, data),
    onSuccess: async (updatedHerb) => {
      await invalidateHerbs()
      toast.success('Planta actualizada', {
        description: updatedHerb.name,
      })
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => herbService.delete(id),
    onSuccess: async (deletedHerb) => {
      await invalidateHerbs()
      toast.success('Planta eliminada', {
        description: deletedHerb.name,
      })
    },
  })

  const addSymptom = useMutation({
    mutationFn: ({
      herbId,
      data,
    }: {
      herbId: string
      data: AddSymptomFormValues
    }) => herbService.addSymptom(herbId, data),
    onSuccess: invalidateHerbs,
  })

  const updateSymptom = useMutation({
    mutationFn: ({
      herbId,
      symptomId,
      data,
    }: {
      herbId: string
      symptomId: string
      data: UpdateTreatmentPayload
    }) => herbService.updateTreatment(herbId, symptomId, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['herbs'] }),
  })

  const removeSymptom = useMutation({
    mutationFn: ({
      herbId,
      symptomId,
    }: {
      herbId: string
      symptomId: string
    }) => herbService.removeTreatment(herbId, symptomId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['herbs'] }),
  })

  return { create, update, remove, addSymptom, updateSymptom, removeSymptom }
}
