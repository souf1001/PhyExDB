export default defineEventHandler(async (event) => {
  const where = getIdPrismaWhereClause(event)

  const experiment = await prisma.experiment.findUnique({
    where,
  })

  if (experiment === null) {
    throw createError({ status: 404, message: "Experiment to edit not found" })
  }

  await authorize(event, experimentAbilities.put, experiment)

  await prisma.experiment.delete({
    where,
  })

  return setResponseStatus(event, 204)
})

defineRouteMeta({
  openAPI: {
    description: "Edit an experiment",
    tags: ["Experiment"],
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "The ID of the experiment",
        schema: {
          type: "string",
          format: "uuid",
        },
      },
    ],
    responses: {
      204: {
        description: "The experiment has been edited.",
      },
      401: {
        description: "Not logged in",
      },
      403: {
        description: "Unauthorized",
      },
      404: {
        description: "Experiment not found",
      },
    },
  },
})
